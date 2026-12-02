/* FasalLedger — data/templates.js
 * Indicative crop starter templates. NOT official recommendations.
 * Every value here is a starting point only: the farmer is expected to
 * edit it inside the app and verify doses/costs with the local DAE
 * (Department of Agricultural Extension) / agriculture officer.
 * Loaded as a plain script so the app also works from file:// with no build step.
 */
(function (global) {
  'use strict';

  const crops = [
    {
      key: 'rice_aman',
      name: { bn: 'আমন ধান', en: 'Aman rice' },
      season: 'aman',
      indicative: {
        costPerBigha: { seed: 800, fertilizer: 3200, irrigation: 800, labor: 5000, other: 1500 },
        yieldKgPerBigha: 650,
        pricePerKg: 28,
        fertilizerKgPerBigha: { urea: 28, tsp: 18, mop: 12 }
      }
    },
    {
      key: 'rice_boro',
      name: { bn: 'বোরো ধান', en: 'Boro rice' },
      season: 'boro',
      indicative: {
        costPerBigha: { seed: 900, fertilizer: 4000, irrigation: 3500, labor: 6000, other: 1800 },
        yieldKgPerBigha: 800,
        pricePerKg: 28,
        fertilizerKgPerBigha: { urea: 32, tsp: 20, mop: 13 }
      }
    },
    {
      key: 'rice_aus',
      name: { bn: 'আউস ধান', en: 'Aus rice' },
      season: 'aus',
      indicative: {
        costPerBigha: { seed: 700, fertilizer: 2800, irrigation: 1500, labor: 4000, other: 1200 },
        yieldKgPerBigha: 550,
        pricePerKg: 28,
        fertilizerKgPerBigha: { urea: 24, tsp: 16, mop: 11 }
      }
    },
    {
      key: 'potato',
      name: { bn: 'আলু', en: 'Potato' },
      season: 'rabi',
      indicative: {
        costPerBigha: { seed: 8000, fertilizer: 4500, irrigation: 2500, labor: 5000, other: 2500 },
        yieldKgPerBigha: 3200,
        pricePerKg: 18,
        fertilizerKgPerBigha: { urea: 70, tsp: 45, mop: 45 }
      }
    },
    {
      key: 'tomato',
      name: { bn: 'টমেটো', en: 'Tomato' },
      season: 'rabi',
      indicative: {
        costPerBigha: { seed: 1500, fertilizer: 5000, irrigation: 2000, labor: 7000, other: 3000 },
        yieldKgPerBigha: 3000,
        pricePerKg: 20,
        fertilizerKgPerBigha: { urea: 50, tsp: 40, mop: 35 }
      }
    },
    {
      key: 'maize',
      name: { bn: 'ভুট্টা', en: 'Maize' },
      season: 'rabi',
      indicative: {
        costPerBigha: { seed: 1800, fertilizer: 4500, irrigation: 2000, labor: 3500, other: 1200 },
        yieldKgPerBigha: 1200,
        pricePerKg: 18,
        fertilizerKgPerBigha: { urea: 50, tsp: 25, mop: 15 }
      }
    },
    {
      key: 'jute',
      name: { bn: 'পাট', en: 'Jute' },
      season: 'other',
      indicative: {
        costPerBigha: { seed: 500, fertilizer: 2500, irrigation: 500, labor: 5000, other: 1000 },
        yieldKgPerBigha: 300,
        pricePerKg: 70,
        fertilizerKgPerBigha: { urea: 35, tsp: 20, mop: 15 }
      }
    },
    {
      key: 'mustard',
      name: { bn: 'সরিষা', en: 'Mustard' },
      season: 'rabi',
      indicative: {
        costPerBigha: { seed: 300, fertilizer: 2000, irrigation: 800, labor: 2000, other: 600 },
        yieldKgPerBigha: 200,
        pricePerKg: 100,
        fertilizerKgPerBigha: { urea: 25, tsp: 20, mop: 10 }
      }
    }
  ];

  /* Indicative market prices (BDT per kg) used by the fertilizer helper.
   * User-editable and persisted in settings; shown with a "verify locally" label. */
  const defaultFertPrices = { urea: 22, tsp: 28, mop: 19 };

  global.Templates = { crops, defaultFertPrices };
})(typeof window !== 'undefined' ? window : this);
