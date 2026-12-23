package com.aryanmouli.rentready;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;

class CoachControllerTest {
  private final TourScoringEngine engine = new TourScoringEngine();
  private final GeminiClient gemini =
      new GeminiClient("", "gemini-3.5-flash-lite",
          "https://generativelanguage.googleapis.com/v1beta/openai/", null, null, engine);
  private final CoachController controller = new CoachController(gemini, engine);

  @Test
  void healthReportsDemoWithoutKey() {
    assertEquals("ok", controller.health().get("status"));
    assertEquals("rentready", controller.health().get("app"));
    assertEquals("demo", controller.health().get("coach"));
  }

  @Test
  void coachFallsBackToDemoWithoutKey() {
    CoachDtos.CoachResponse res = controller.coach(new CoachDtos.CoachRequest(
        "verdict", "Maple Court 2B", 1650.0, 145.0, 160.0, 75.0, 3300.0, 75.0,
        12, 38.0, 5200.0, List.of("waterStains", "weakLocks"), List.of(), ""));
    assertEquals("demo", res.source());
    assertTrue(res.score() < 80, "score " + res.score());
    assertTrue(res.message().contains("Maple Court 2B"));
    assertEquals(2030.0, res.trueMonthly(), 0.01);
  }

  @Test
  void coachHandlesEmptyBody() {
    CoachDtos.CoachResponse res = controller.coach(null);
    assertEquals("demo", res.source());
    assertTrue(res.score() >= 0 && res.score() <= 100);
  }

  @Test
  void landlordKindWritesPoliteMessage() {
    CoachDtos.CoachResponse res = controller.coach(new CoachDtos.CoachRequest(
        "landlord", "Elm Street flat", 1400.0, 0.0, 120.0, 0.0, 1400.0, 50.0,
        12, 20.0, 0.0, List.of(), List.of(), ""));
    assertTrue(res.message().contains("Elm Street flat"));
    assertTrue(res.message().contains("thank you for the tour"));
  }
}
