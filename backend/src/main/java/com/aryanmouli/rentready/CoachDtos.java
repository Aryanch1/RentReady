package com.aryanmouli.rentready;

import java.util.List;

/** Request and response shapes for POST /api/coach. */
public final class CoachDtos {
  private CoachDtos() {}

  public record CoachRequest(
      String kind,
      String placeName,
      Double rent,
      Double monthlyFees,
      Double utilities,
      Double parking,
      Double deposit,
      Double applicationFee,
      Integer leaseMonths,
      Double commuteMinutes,
      Double monthlyIncome,
      List<String> issues,
      List<String> positives,
      String note) {}

  public record CoachResponse(
      String message,
      List<String> tips,
      String source,
      int score,
      String band,
      double trueMonthly,
      double moveInCost) {}
}
