package com.aryanmouli.rentready;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;

class TourScoringEngineTest {
  private final TourScoringEngine engine = new TourScoringEngine();

  private CoachDtos.CoachRequest tour(double fees, double deposit, double commute,
      double income, List<String> issues, List<String> positives) {
    return new CoachDtos.CoachRequest("verdict", "Test place", 1500.0, fees, 120.0, 0.0,
        deposit, 50.0, 12, commute, income, issues, positives, "");
  }

  @Test
  void cleanTourScoresHighWithExactCosts() {
    var a = engine.assess(tour(0, 1500, 20, 0, List.of(), List.of()));
    assertEquals(1620.0, a.trueMonthly(), 0.01);
    assertEquals(3170.0, a.moveInCost(), 0.01);
    assertTrue(a.score() >= 90, "score " + a.score());
    assertEquals("strong", a.band());
    assertTrue(a.flags().isEmpty());
  }

  @Test
  void demoTourMatchesAppMath() {
    var r = new CoachDtos.CoachRequest("verdict", "Demo: Maple Court 2B", 1650.0, 145.0,
        160.0, 75.0, 3300.0, 75.0, 12, 38.0, 5200.0,
        List.of("waterStains", "weakLocks", "loudStreet", "poorLight"),
        List.of("inUnitLaundry", "dishwasher"), "");
    var a = engine.assess(r);
    assertEquals(2030.0, a.trueMonthly(), 0.01);
    assertEquals(5405.0, a.moveInCost(), 0.01);
    assertTrue(a.score() < 65, "score " + a.score());
    assertTrue(a.flags().contains("water stains"));
  }

  @Test
  void burdensAndIssuesLowerScoreInOrder() {
    int clean = engine.assess(tour(0, 1500, 20, 0, List.of(), List.of())).score();
    assertTrue(engine.assess(tour(0, 1500, 20, 0, List.of("pestSigns"), List.of())).score() < clean);
    assertTrue(engine.assess(tour(600, 1500, 20, 0, List.of(), List.of())).score()
        < engine.assess(tour(300, 1500, 20, 0, List.of(), List.of())).score());
    assertTrue(engine.assess(tour(0, 4500, 20, 0, List.of(), List.of())).score()
        < engine.assess(tour(0, 2400, 20, 0, List.of(), List.of())).score());
    assertTrue(engine.assess(tour(0, 1500, 75, 0, List.of(), List.of())).score()
        < engine.assess(tour(0, 1500, 35, 0, List.of(), List.of())).score());
    assertTrue(engine.assess(tour(0, 1500, 20, 3000, List.of(), List.of())).score()
        < engine.assess(tour(0, 1500, 20, 9000, List.of(), List.of())).score());
  }

  @Test
  void positivesAreCappedAndBandsLineUp() {
    var all = List.of("inUnitLaundry", "dishwasher", "centralAir", "goodLight", "quietStreet",
        "secureEntry", "responsiveLandlord", "parkingIncluded", "utilitiesIncluded",
        "recentlyRenovated", "storageSpace", "outdoorSpace");
    int withPos = engine.assess(tour(0, 1500, 20, 0, List.of("pestSigns"), all)).score();
    int without = engine.assess(tour(0, 1500, 20, 0, List.of("pestSigns"), List.of())).score();
    assertTrue(withPos - without <= 12);
    assertTrue(withPos > without);
    assertEquals("strong", engine.band(85));
    assertEquals("promising", engine.band(70));
    assertEquals("caution", engine.band(50));
    assertEquals("walkaway", engine.band(20));
  }
}
