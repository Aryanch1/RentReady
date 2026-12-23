package com.aryanmouli.rentready;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Calls Google Gemini (gemini-3.5-flash-lite) through the
 * OpenAI-compatible endpoint, asking for a plain words renting coach
 * reply as strict JSON.
 *
 * The API key comes from the GEMINI_API_KEY environment variable only.
 * When no key is set, or the call fails, the caller falls back to the
 * labelled demo coach instead of failing the request.
 */
@Service
public class GeminiClient {

  private static final String SYSTEM_PROMPT =
      "You are a plain words apartment renting coach. Reply with ONLY a JSON object, no markdown "
          + "fences, no extra text, with exactly these fields: "
          + "message (string, under 180 words, warm and concrete; for kind landlord write a polite "
          + "message to the landlord asking the key questions, for kind negotiate write a negotiation "
          + "script, otherwise a plain words verdict), "
          + "tips (array of 3 short simple sentences). "
          + "This is general guidance only, never legal advice: remind the reader to verify the lease "
          + "and deposit rules locally and to get repair promises in writing.";

  private final String apiKey;
  private final String model;
  private final String baseUrl;
  private final HttpClient http;
  private final ObjectMapper mapper;
  private final TourScoringEngine engine;

  // @Autowired is required: the class also has a package-private
  // constructor used by unit tests, so without it Spring falls back
  // to looking for a no-arg constructor and boot fails.
  @Autowired
  public GeminiClient(
      @Value("${rentready.gemini.api-key:}") String apiKey,
      @Value("${rentready.gemini.model:gemini-3.5-flash-lite}") String model,
      @Value("${rentready.gemini.base-url:https://generativelanguage.googleapis.com/v1beta/openai/}")
          String baseUrl,
      TourScoringEngine engine) {
    this(apiKey, model, baseUrl,
        HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build(),
        new ObjectMapper(), engine);
  }

  GeminiClient(String apiKey, String model, String baseUrl, HttpClient http,
      ObjectMapper mapper, TourScoringEngine engine) {
    this.apiKey = apiKey == null ? "" : apiKey.trim();
    this.model = model;
    this.baseUrl = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
    this.http = http;
    this.mapper = mapper;
    this.engine = engine;
  }

  public boolean isConfigured() {
    return !apiKey.isBlank();
  }

  public CoachDtos.CoachResponse coach(CoachDtos.CoachRequest r) throws Exception {
    if (!isConfigured()) {
      throw new IllegalStateException("GEMINI_API_KEY is not set");
    }
    TourScoringEngine.Assessment a = engine.assess(r);
    String place = r.placeName() == null || r.placeName().isBlank() ? "Unnamed tour" : r.placeName();
    String userPrompt = "Tour: " + place + ". Kind: " + (r.kind() == null ? "verdict" : r.kind())
        + ". Tour score " + a.score() + " of 100 (" + a.band() + "). True monthly cost "
        + TourScoringEngine.money(a.trueMonthly()) + ", move in cost "
        + TourScoringEngine.money(a.moveInCost()) + ". Red flags: "
        + (a.flags().isEmpty() ? "none tapped" : String.join(", ", a.flags())) + "."
        + (r.note() == null || r.note().isBlank() ? "" : " Renter note: " + r.note());

    var body = mapper.createObjectNode();
    body.put("model", model);
    body.put("temperature", 0.6);
    var messages = body.putArray("messages");
    messages.addObject().put("role", "system").put("content", SYSTEM_PROMPT);
    messages.addObject().put("role", "user").put("content", userPrompt);

    HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create(baseUrl + "chat/completions"))
        .timeout(Duration.ofSeconds(30))
        .header("Content-Type", "application/json")
        .header("Authorization", "Bearer " + apiKey)
        .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body)))
        .build();
    HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() / 100 != 2) {
      throw new IllegalStateException("Gemini HTTP " + response.statusCode());
    }
    JsonNode root = mapper.readTree(response.body());
    String content = root.path("choices").path(0).path("message").path("content").asText("");
    if (content.isBlank()) throw new IllegalStateException("Empty Gemini reply");
    String cleaned = content.trim()
        .replaceFirst("^```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
    JsonNode parsed = mapper.readTree(cleaned);
    String message = parsed.path("message").asText("");
    if (message.isBlank()) throw new IllegalStateException("Gemini reply had no message");
    List<String> tips = new ArrayList<>();
    for (JsonNode tip : parsed.path("tips")) {
      if (!tip.asText("").isBlank()) tips.add(tip.asText());
    }
    if (tips.isEmpty()) tips = engine.demoCoach(r).tips();
    return new CoachDtos.CoachResponse(message, tips, "live",
        a.score(), a.band(), a.trueMonthly(), a.moveInCost());
  }
}
