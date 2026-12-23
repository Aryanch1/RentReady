package com.aryanmouli.rentready;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * Mirror of the on-device engine in lib/rent.ts: tour score 0 to 100,
 * true monthly cost, move in cost, red flags, and the labelled demo
 * coach used when no Gemini key is configured. General guidance only,
 * not legal advice and not an inspection.
 */
@Component
public class TourScoringEngine {

  static final Map<String, Integer> ISSUE_POINTS = Map.ofEntries(
      Map.entry("waterStains", 14), Map.entry("mustySmell", 10),
      Map.entry("weakLocks", 13), Map.entry("noHeatControl", 9),
      Map.entry("pestSigns", 15), Map.entry("loudStreet", 7),
      Map.entry("poorLight", 6), Map.entry("lowPressure", 8),
      Map.entry("crackedWalls", 7), Map.entry("brokenAppliances", 10),
      Map.entry("noSmokeAlarm", 14), Map.entry("draftyWindows", 7),
      Map.entry("pressureToSign", 12), Map.entry("vagueFees", 11),
      Map.entry("unsafeArea", 12), Map.entry("noLaundry", 5),
      Map.entry("tinyKitchen", 5), Map.entry("poorPhoneSignal", 6));
  static final Map<String, String> ISSUE_LABEL = Map.ofEntries(
      Map.entry("waterStains", "water stains"), Map.entry("mustySmell", "musty smell"),
      Map.entry("weakLocks", "weak locks"), Map.entry("noHeatControl", "no heat control"),
      Map.entry("pestSigns", "pest signs"), Map.entry("loudStreet", "loud street"),
      Map.entry("poorLight", "poor light"), Map.entry("lowPressure", "low water pressure"),
      Map.entry("crackedWalls", "cracked walls"), Map.entry("brokenAppliances", "broken appliances"),
      Map.entry("noSmokeAlarm", "no smoke alarm"), Map.entry("draftyWindows", "drafty windows"),
      Map.entry("pressureToSign", "pressure to sign"), Map.entry("vagueFees", "vague fees"),
      Map.entry("unsafeArea", "feels unsafe"), Map.entry("noLaundry", "no laundry"),
      Map.entry("tinyKitchen", "tiny kitchen"), Map.entry("poorPhoneSignal", "poor phone signal"));
  static final Map<String, Integer> POSITIVE_POINTS = Map.ofEntries(
      Map.entry("inUnitLaundry", 3), Map.entry("dishwasher", 2),
      Map.entry("centralAir", 3), Map.entry("goodLight", 3),
      Map.entry("quietStreet", 3), Map.entry("secureEntry", 3),
      Map.entry("responsiveLandlord", 3), Map.entry("parkingIncluded", 2),
      Map.entry("utilitiesIncluded", 3), Map.entry("recentlyRenovated", 2),
      Map.entry("storageSpace", 2), Map.entry("outdoorSpace", 2));

  public record Assessment(int score, String band, double trueMonthly,
      double effectiveMonthly, double moveInCost, List<String> flags) {}

  private static double num(Double value, double fallback, double low, double high) {
    if (value == null || value.isNaN() || value.isInfinite()) return fallback;
    return Math.max(low, Math.min(high, value));
  }

  public Assessment assess(CoachDtos.CoachRequest r) {
    double rent = num(r.rent(), 1500, 0, 20000);
    double fees = num(r.monthlyFees(), 0, 0, 3000);
    double utilities = num(r.utilities(), 120, 0, 3000);
    double parking = num(r.parking(), 0, 0, 2000);
    double deposit = num(r.deposit(), 1500, 0, 40000);
    double appFee = num(r.applicationFee(), 50, 0, 2000);
    int months = r.leaseMonths() == null ? 12 : Math.max(1, Math.min(48, r.leaseMonths()));
    double commute = num(r.commuteMinutes(), 20, 0, 240);
    double income = num(r.monthlyIncome(), 0, 0, 50000);

    double trueMonthly = rent + fees + utilities + parking;
    double effectiveMonthly = trueMonthly + (deposit + appFee) / months;
    double moveInCost = deposit + trueMonthly + appFee;
    double feesShare = rent > 0 ? (fees + utilities + parking) / rent : 0;

    int score = 100;
    List<Map.Entry<String, Integer>> flags = new ArrayList<>();
    if (r.issues() != null) {
      for (String id : r.issues()) {
        Integer points = ISSUE_POINTS.get(id);
        if (points != null) {
          score -= points;
          flags.add(Map.entry(ISSUE_LABEL.get(id), points));
        }
      }
    }
    if (feesShare >= 0.35) { score -= 12; flags.add(Map.entry("hidden costs over 35% of rent", 12)); }
    else if (feesShare >= 0.2) { score -= 8; flags.add(Map.entry("hidden costs over 20% of rent", 8)); }
    else if (feesShare >= 0.1) { score -= 4; flags.add(Map.entry("extra monthly costs over 10% of rent", 4)); }
    if (rent > 0 && deposit > rent * 2) { score -= 10; flags.add(Map.entry("deposit over two months rent", 10)); }
    else if (rent > 0 && deposit > rent * 1.5) { score -= 6; flags.add(Map.entry("deposit over 1.5 months rent", 6)); }
    if (appFee >= 150) { score -= 5; flags.add(Map.entry("high application fee", 5)); }
    if (commute >= 60) { score -= 9; flags.add(Map.entry("commute over an hour", 9)); }
    else if (commute >= 45) { score -= 6; flags.add(Map.entry("long commute", 6)); }
    else if (commute >= 30) { score -= 3; flags.add(Map.entry("commute over 30 minutes", 3)); }
    if (income > 0) {
      double share = trueMonthly / income;
      if (share >= 0.5) { score -= 14; flags.add(Map.entry("true cost over half of income", 14)); }
      else if (share >= 0.4) { score -= 9; flags.add(Map.entry("true cost over 40% of income", 9)); }
      else if (share >= 0.3) { score -= 5; flags.add(Map.entry("true cost over 30% of income", 5)); }
      else score += 3;
    }
    if (months >= 24) score -= 3;
    if (months <= 6) score -= 2;
    int bonus = 0;
    if (r.positives() != null) {
      for (String id : r.positives()) bonus += POSITIVE_POINTS.getOrDefault(id, 0);
    }
    score += Math.min(12, bonus);
    score = Math.max(0, Math.min(100, score));
    flags.sort(Comparator.comparingInt((Map.Entry<String, Integer> e) -> e.getValue()).reversed());
    List<String> labels = flags.stream().map(Map.Entry::getKey).toList();
    return new Assessment(score, band(score), trueMonthly, effectiveMonthly, moveInCost, labels);
  }

  public String band(int score) {
    if (score >= 80) return "strong";
    if (score >= 65) return "promising";
    if (score >= 45) return "caution";
    return "walkaway";
  }

  static String money(double n) {
    return "$" + String.format("%,d", Math.round(n));
  }

  public CoachDtos.CoachResponse demoCoach(CoachDtos.CoachRequest r) {
    Assessment a = assess(r);
    String place = r.placeName() == null || r.placeName().isBlank() ? "Unnamed tour" : r.placeName().trim();
    String kind = r.kind() == null ? "verdict" : r.kind();
    String note = r.note() == null ? "" : r.note().trim();
    String top = String.join(", ", a.flags().stream().limit(3).toList());
    String message;
    if (kind.equals("landlord")) {
      message = "Hello, thank you for the tour of " + place + ". Before I decide, could you please "
          + "answer in writing: what is the itemised total due before keys, which monthly fees can rise "
          + "during the lease, how are maintenance requests handled, and what earns a full deposit refund? "
          + "My understanding is " + money(a.trueMonthly()) + " a month all in, about "
          + money(a.moveInCost()) + " due before keys. Please correct me if that is wrong."
          + (note.isEmpty() ? "" : " One more thing: " + note);
    } else if (kind.equals("negotiate")) {
      message = "For " + place + " (" + a.score() + " of 100, " + a.band() + "), open with the numbers: "
          + "true cost is " + money(a.trueMonthly()) + " a month. Name the top flags"
          + (top.isEmpty() ? "" : " (" + top + ")")
          + " and ask for one concrete trade: a fee waived, repairs finished before move in, a lower "
          + "deposit, or a rent cut for a longer lease. Get any yes in writing."
          + (note.isEmpty() ? "" : " Your note: " + note);
    } else {
      message = place + " scores " + a.score() + " of 100 (" + a.band() + "). True cost is "
          + money(a.trueMonthly()) + " a month, move in about " + money(a.moveInCost()) + " up front. "
          + (top.isEmpty()
              ? "No red flags tapped. Still read the lease at home and verify ownership before paying."
              : "Biggest flags: " + top + ". Settle those in writing before signing.")
          + (note.isEmpty() ? "" : " You added: " + note);
    }
    return new CoachDtos.CoachResponse(message, List.of(
        "True cost beats advertised rent. Compare tours by true monthly and move in cost.",
        "Every repair promise needs to be in writing with a date before you sign.",
        "General guidance only, not legal advice. Verify the lease and deposit rules locally."),
        "demo", a.score(), a.band(), a.trueMonthly(), a.moveInCost());
  }
}
