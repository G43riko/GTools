import { describe, it } from "@std/testing/bdd";
import { expect } from "@std/expect";

import { calcCrow } from "./geo-utils.ts";

describe("calcCrow", () => {
    it("should calculate the distance between two points correctly", () => {
        // Test case 1: Two points on the equator (easy to calculate manually or verify with online tools)
        const lat1 = 0;
        const lon1 = 0;
        const lat2 = 0;
        const lon2 = 10;
        // 10° of longitude at the equator on a sphere with radius 6371 km: 6371 * 10 * π / 180
        const expectedDistance1 = 6371 * Math.PI / 18;
        const distance1 = calcCrow(lat1, lon1, lat2, lon2);
        expect(distance1).toBeCloseTo(expectedDistance1, 6);

        // Test case 2: Two points with different latitudes and longitudes
        const lat3 = 40.7128; // New York City
        const lon3 = -74.0060;
        const lat4 = 34.0522; // Los Angeles
        const lon4 = -118.2437;
        const expectedDistance2 = 3936; // great-circle distance in km (spherical model)
        const distance2 = calcCrow(lat3, lon3, lat4, lon4);
        expect(Math.abs(distance2 - expectedDistance2)).toBeLessThan(5);

        // Test case 3: Same point (distance should be 0)
        const lat5 = 40;
        const lon5 = -70;
        const expectedDistance3 = 0;
        const distance3 = calcCrow(lat5, lon5, lat5, lon5);
        expect(distance3).toBeCloseTo(expectedDistance3, 5); // Use a tolerance since it might not be exactly 0 due to floating point math

        // Test case 4: Points at opposite poles
        const lat6 = 90;
        const lon6 = 0;
        const lat7 = -90;
        const lon7 = 0;
        const expectedDistance4 = 6371 * Math.PI; // half of the circumference
        const distance4 = calcCrow(lat6, lon6, lat7, lon7);
        expect(distance4).toBeCloseTo(expectedDistance4, 6);
    });

    it("should handle negative coordinates correctly", () => {
        const lat1 = -20;
        const lon1 = -30;
        const lat2 = 10;
        const lon2 = 40;
        const distance = calcCrow(lat1, lon1, lat2, lon2);
        expect(distance).toBeGreaterThan(0); // Distance should be positive
    });

    it("should handle large coordinate values", () => {
        const lat1 = 80;
        const lon1 = 170;
        const lat2 = -85;
        const lon2 = -160;
        const distance = calcCrow(lat1, lon1, lat2, lon2);
        expect(distance).toBeGreaterThan(0); // Distance should be positive
    });
});
