import type { Vehicle } from '../types';

type SeedVehicle = Omit<Vehicle, 'createdAt'>;

const rangeYears = (start: number, end: number): number[] => {
  const res: number[] = [];
  for (let y = end; y >= start; y -= 1) {
    res.push(y);
  }
  return res.slice(0, 25);
};

const v = (
  id: string,
  make: string,
  model: string,
  startYear: number,
  endYear: number,
  fuelTypes: string[]
): SeedVehicle => ({
  id,
  make,
  model,
  years: rangeYears(startYear, endYear),
  fuelTypes,
});

export const REAL_WORLD_VEHICLES: SeedVehicle[] = [
  // 1. Maruti Suzuki
  v('maruti-alto-800', 'Maruti Suzuki', 'Alto 800', 2012, 2023, ['Petrol', 'CNG']),
  v('maruti-alto-k10', 'Maruti Suzuki', 'Alto K10', 2010, 2026, ['Petrol', 'CNG']),
  v('maruti-s-presso', 'Maruti Suzuki', 'S-Presso', 2019, 2026, ['Petrol', 'CNG']),
  v('maruti-wagonr', 'Maruti Suzuki', 'WagonR', 2006, 2026, ['Petrol', 'CNG']),
  v('maruti-celerio', 'Maruti Suzuki', 'Celerio', 2014, 2026, ['Petrol', 'CNG']),
  v('maruti-ignis', 'Maruti Suzuki', 'Ignis', 2017, 2026, ['Petrol']),
  v('maruti-swift', 'Maruti Suzuki', 'Swift', 2005, 2026, ['Petrol', 'Diesel', 'CNG']),
  v('maruti-dzire', 'Maruti Suzuki', 'Dzire', 2008, 2026, ['Petrol', 'Diesel', 'CNG']),
  v('maruti-baleno', 'Maruti Suzuki', 'Baleno', 2015, 2026, ['Petrol', 'CNG']),
  v('maruti-fronx', 'Maruti Suzuki', 'Fronx', 2023, 2026, ['Petrol', 'CNG']),
  v('maruti-brezza', 'Maruti Suzuki', 'Brezza', 2016, 2026, ['Petrol', 'Diesel', 'CNG', 'Hybrid']),
  v('maruti-grand-vitara', 'Maruti Suzuki', 'Grand Vitara', 2022, 2026, ['Petrol', 'CNG', 'Hybrid']),
  v('maruti-ertiga', 'Maruti Suzuki', 'Ertiga', 2012, 2026, ['Petrol', 'Diesel', 'CNG']),
  v('maruti-xl6', 'Maruti Suzuki', 'XL6', 2019, 2026, ['Petrol', 'CNG']),
  v('maruti-ciaz', 'Maruti Suzuki', 'Ciaz', 2014, 2025, ['Petrol', 'Diesel']),
  v('maruti-jimny', 'Maruti Suzuki', 'Jimny', 2023, 2026, ['Petrol']),
  v('maruti-invicto', 'Maruti Suzuki', 'Invicto', 2023, 2026, ['Hybrid']),
  v('maruti-eeco', 'Maruti Suzuki', 'Eeco', 2010, 2026, ['Petrol', 'CNG']),
  v('maruti-s-cross', 'Maruti Suzuki', 'S-Cross', 2015, 2022, ['Petrol', 'Diesel']),
  v('maruti-ritz', 'Maruti Suzuki', 'Ritz', 2009, 2017, ['Petrol', 'Diesel']),
  v('maruti-sx4', 'Maruti Suzuki', 'SX4', 2007, 2014, ['Petrol', 'Diesel', 'CNG']),

  // 2. Hyundai
  v('hyundai-santro', 'Hyundai', 'Santro', 2005, 2022, ['Petrol', 'CNG']),
  v('hyundai-eon', 'Hyundai', 'Eon', 2011, 2019, ['Petrol']),
  v('hyundai-i10', 'Hyundai', 'i10', 2007, 2017, ['Petrol', 'CNG']),
  v('hyundai-grand-i10-nios', 'Hyundai', 'Grand i10 Nios', 2019, 2026, ['Petrol', 'Diesel', 'CNG']),
  v('hyundai-i20', 'Hyundai', 'i20', 2008, 2026, ['Petrol', 'Diesel']),
  v('hyundai-i20-nline', 'Hyundai', 'i20 N Line', 2021, 2026, ['Petrol']),
  v('hyundai-aura', 'Hyundai', 'Aura', 2020, 2026, ['Petrol', 'Diesel', 'CNG']),
  v('hyundai-xcent', 'Hyundai', 'Xcent', 2014, 2020, ['Petrol', 'Diesel', 'CNG']),
  v('hyundai-exter', 'Hyundai', 'Exter', 2023, 2026, ['Petrol', 'CNG']),
  v('hyundai-venue', 'Hyundai', 'Venue', 2019, 2026, ['Petrol', 'Diesel']),
  v('hyundai-creta', 'Hyundai', 'Creta', 2015, 2026, ['Petrol', 'Diesel', 'EV']),
  v('hyundai-creta-nline', 'Hyundai', 'Creta N Line', 2024, 2026, ['Petrol']),
  v('hyundai-alcazar', 'Hyundai', 'Alcazar', 2021, 2026, ['Petrol', 'Diesel']),
  v('hyundai-verna', 'Hyundai', 'Verna', 2006, 2026, ['Petrol', 'Diesel']),
  v('hyundai-elantra', 'Hyundai', 'Elantra', 2012, 2021, ['Petrol', 'Diesel']),
  v('hyundai-tucson', 'Hyundai', 'Tucson', 2016, 2026, ['Petrol', 'Diesel']),
  v('hyundai-kona-ev', 'Hyundai', 'Kona Electric', 2019, 2024, ['EV']),
  v('hyundai-ioniq-5', 'Hyundai', 'Ioniq 5', 2022, 2026, ['EV']),
  v('hyundai-ioniq-6', 'Hyundai', 'Ioniq 6', 2023, 2026, ['EV']),
  v('hyundai-santa-fe', 'Hyundai', 'Santa Fe', 2014, 2026, ['Petrol', 'Diesel', 'Hybrid']),

  // 3. Tata
  v('tata-tiago', 'Tata', 'Tiago', 2016, 2026, ['Petrol', 'Diesel', 'CNG']),
  v('tata-tiago-ev', 'Tata', 'Tiago EV', 2022, 2026, ['EV']),
  v('tata-tigor', 'Tata', 'Tigor', 2017, 2026, ['Petrol', 'Diesel', 'CNG']),
  v('tata-tigor-ev', 'Tata', 'Tigor EV', 2021, 2026, ['EV']),
  v('tata-altroz', 'Tata', 'Altroz', 2020, 2026, ['Petrol', 'Diesel', 'CNG']),
  v('tata-punch', 'Tata', 'Punch', 2021, 2026, ['Petrol', 'CNG']),
  v('tata-punch-ev', 'Tata', 'Punch EV', 2024, 2026, ['EV']),
  v('tata-nexon', 'Tata', 'Nexon', 2017, 2026, ['Petrol', 'Diesel', 'CNG', 'EV']),
  v('tata-curvv', 'Tata', 'Curvv', 2024, 2026, ['Petrol', 'Diesel', 'EV']),
  v('tata-harrier', 'Tata', 'Harrier', 2019, 2026, ['Diesel', 'Petrol']),
  v('tata-safari', 'Tata', 'Safari', 2005, 2026, ['Diesel']),
  v('tata-hexa', 'Tata', 'Hexa', 2017, 2020, ['Diesel']),
  v('tata-zest', 'Tata', 'Zest', 2014, 2019, ['Petrol', 'Diesel']),
  v('tata-nano', 'Tata', 'Nano', 2009, 2018, ['Petrol', 'CNG']),
  v('tata-indica-vista', 'Tata', 'Indica Vista', 2008, 2015, ['Petrol', 'Diesel']),

  // 4. Mahindra
  v('mahindra-bolero', 'Mahindra', 'Bolero', 2005, 2026, ['Diesel']),
  v('mahindra-bolero-neo', 'Mahindra', 'Bolero Neo', 2021, 2026, ['Diesel']),
  v('mahindra-xuv300', 'Mahindra', 'XUV300', 2019, 2024, ['Petrol', 'Diesel']),
  v('mahindra-xuv-3xo', 'Mahindra', 'XUV 3XO', 2024, 2026, ['Petrol', 'Diesel']),
  v('mahindra-xuv400', 'Mahindra', 'XUV400 EV', 2023, 2026, ['EV']),
  v('mahindra-thar', 'Mahindra', 'Thar', 2010, 2026, ['Petrol', 'Diesel']),
  v('mahindra-thar-roxx', 'Mahindra', 'Thar Roxx', 2024, 2026, ['Petrol', 'Diesel']),
  v('mahindra-scorpio-classic', 'Mahindra', 'Scorpio Classic', 2006, 2026, ['Diesel']),
  v('mahindra-scorpio-n', 'Mahindra', 'Scorpio-N', 2022, 2026, ['Petrol', 'Diesel']),
  v('mahindra-xuv500', 'Mahindra', 'XUV500', 2011, 2021, ['Petrol', 'Diesel']),
  v('mahindra-xuv700', 'Mahindra', 'XUV700', 2021, 2026, ['Petrol', 'Diesel']),
  v('mahindra-marazzo', 'Mahindra', 'Marazzo', 2018, 2024, ['Diesel']),
  v('mahindra-be6', 'Mahindra', 'BE 6', 2025, 2026, ['EV']),
  v('mahindra-xev9e', 'Mahindra', 'XEV 9e', 2025, 2026, ['EV']),
  v('mahindra-kuv100', 'Mahindra', 'KUV100 NXT', 2016, 2023, ['Petrol', 'Diesel']),

  // 5. Kia
  v('kia-sonet', 'Kia', 'Sonet', 2020, 2026, ['Petrol', 'Diesel']),
  v('kia-syros', 'Kia', 'Syros', 2025, 2026, ['Petrol', 'Diesel']),
  v('kia-seltos', 'Kia', 'Seltos', 2019, 2026, ['Petrol', 'Diesel']),
  v('kia-carens', 'Kia', 'Carens', 2022, 2026, ['Petrol', 'Diesel']),
  v('kia-carnival', 'Kia', 'Carnival', 2020, 2026, ['Diesel']),
  v('kia-ev6', 'Kia', 'EV6', 2022, 2026, ['EV']),
  v('kia-ev9', 'Kia', 'EV9', 2024, 2026, ['EV']),
  v('kia-sportage', 'Kia', 'Sportage', 2016, 2026, ['Petrol', 'Hybrid', 'Diesel']),
  v('kia-sorento', 'Kia', 'Sorento', 2015, 2026, ['Petrol', 'Hybrid', 'Diesel']),

  // 6. Toyota
  v('toyota-glanza', 'Toyota', 'Glanza', 2019, 2026, ['Petrol', 'CNG']),
  v('toyota-taisor', 'Toyota', 'Urban Cruiser Taisor', 2024, 2026, ['Petrol', 'CNG']),
  v('toyota-hyryder', 'Toyota', 'Urban Cruiser Hyryder', 2022, 2026, ['Petrol', 'CNG', 'Hybrid']),
  v('toyota-rumion', 'Toyota', 'Rumion', 2023, 2026, ['Petrol', 'CNG']),
  v('toyota-innova-crysta', 'Toyota', 'Innova Crysta', 2016, 2026, ['Diesel', 'Petrol']),
  v('toyota-innova-hycross', 'Toyota', 'Innova Hycross', 2022, 2026, ['Petrol', 'Hybrid']),
  v('toyota-fortuner', 'Toyota', 'Fortuner', 2009, 2026, ['Diesel', 'Petrol']),
  v('toyota-hilux', 'Toyota', 'Hilux', 2015, 2026, ['Diesel']),
  v('toyota-camry', 'Toyota', 'Camry', 2012, 2026, ['Petrol', 'Hybrid']),
  v('toyota-vellfire', 'Toyota', 'Vellfire', 2020, 2026, ['Hybrid']),
  v('toyota-corolla-altis', 'Toyota', 'Corolla Altis', 2008, 2025, ['Petrol', 'Diesel', 'Hybrid']),
  v('toyota-etios', 'Toyota', 'Etios', 2010, 2020, ['Petrol', 'Diesel']),
  v('toyota-rav4', 'Toyota', 'RAV4', 2013, 2026, ['Petrol', 'Hybrid', 'Plug-in Hybrid']),
  v('toyota-land-cruiser', 'Toyota', 'Land Cruiser 300', 2021, 2026, ['Diesel', 'Petrol']),
  v('toyota-prius', 'Toyota', 'Prius', 2010, 2026, ['Hybrid', 'Plug-in Hybrid']),

  // 7. Honda
  v('honda-amaze', 'Honda', 'Amaze', 2013, 2026, ['Petrol', 'Diesel']),
  v('honda-city', 'Honda', 'City', 2008, 2026, ['Petrol', 'Diesel', 'Hybrid']),
  v('honda-elevate', 'Honda', 'Elevate', 2023, 2026, ['Petrol']),
  v('honda-jazz', 'Honda', 'Jazz', 2009, 2023, ['Petrol', 'Diesel']),
  v('honda-wrv', 'Honda', 'WR-V', 2017, 2023, ['Petrol', 'Diesel']),
  v('honda-civic', 'Honda', 'Civic', 2006, 2026, ['Petrol', 'Diesel', 'Hybrid']),
  v('honda-crv', 'Honda', 'CR-V', 2007, 2026, ['Petrol', 'Diesel', 'Hybrid']),
  v('honda-brio', 'Honda', 'Brio', 2011, 2019, ['Petrol']),
  v('honda-accord', 'Honda', 'Accord', 2008, 2026, ['Petrol', 'Hybrid']),

  // 8. Volkswagen
  v('vw-polo', 'Volkswagen', 'Polo', 2010, 2024, ['Petrol', 'Diesel']),
  v('vw-vento', 'Volkswagen', 'Vento', 2010, 2022, ['Petrol', 'Diesel']),
  v('vw-ameo', 'Volkswagen', 'Ameo', 2016, 2020, ['Petrol', 'Diesel']),
  v('vw-taigun', 'Volkswagen', 'Taigun', 2021, 2026, ['Petrol']),
  v('vw-virtus', 'Volkswagen', 'Virtus', 2022, 2026, ['Petrol']),
  v('vw-tiguan', 'Volkswagen', 'Tiguan', 2017, 2026, ['Petrol', 'Diesel']),
  v('vw-golf', 'Volkswagen', 'Golf GTI', 2015, 2026, ['Petrol', 'Hybrid']),
  v('vw-passat', 'Volkswagen', 'Passat', 2011, 2025, ['Petrol', 'Diesel']),
  v('vw-id4', 'Volkswagen', 'ID.4', 2021, 2026, ['EV']),

  // 9. Skoda
  v('skoda-kylaq', 'Skoda', 'Kylaq', 2025, 2026, ['Petrol']),
  v('skoda-kushaq', 'Skoda', 'Kushaq', 2021, 2026, ['Petrol']),
  v('skoda-slavia', 'Skoda', 'Slavia', 2022, 2026, ['Petrol']),
  v('skoda-rapid', 'Skoda', 'Rapid', 2011, 2022, ['Petrol', 'Diesel']),
  v('skoda-octavia', 'Skoda', 'Octavia', 2013, 2026, ['Petrol', 'Diesel']),
  v('skoda-superb', 'Skoda', 'Superb', 2009, 2026, ['Petrol', 'Diesel']),
  v('skoda-kodiaq', 'Skoda', 'Kodiaq', 2017, 2026, ['Petrol', 'Diesel']),

  // 10. MG Motor
  v('mg-comet-ev', 'MG Motor', 'Comet EV', 2023, 2026, ['EV']),
  v('mg-windsor-ev', 'MG Motor', 'Windsor EV', 2024, 2026, ['EV']),
  v('mg-astor', 'MG Motor', 'Astor', 2021, 2026, ['Petrol']),
  v('mg-zs-ev', 'MG Motor', 'ZS EV', 2020, 2026, ['EV']),
  v('mg-hector', 'MG Motor', 'Hector', 2019, 2026, ['Petrol', 'Diesel', 'Hybrid']),
  v('mg-hector-plus', 'MG Motor', 'Hector Plus', 2020, 2026, ['Petrol', 'Diesel']),
  v('mg-gloster', 'MG Motor', 'Gloster', 2020, 2026, ['Diesel']),

  // 11. Renault
  v('renault-kwid', 'Renault', 'Kwid', 2015, 2026, ['Petrol']),
  v('renault-triber', 'Renault', 'Triber', 2019, 2026, ['Petrol']),
  v('renault-kiger', 'Renault', 'Kiger', 2021, 2026, ['Petrol']),
  v('renault-duster', 'Renault', 'Duster', 2012, 2026, ['Petrol', 'Diesel']),

  // 12. Nissan
  v('nissan-magnite', 'Nissan', 'Magnite', 2020, 2026, ['Petrol']),
  v('nissan-kicks', 'Nissan', 'Kicks', 2019, 2025, ['Petrol', 'Diesel']),
  v('nissan-xtrail', 'Nissan', 'X-Trail', 2024, 2026, ['Petrol', 'Hybrid']),
  v('nissan-sunny', 'Nissan', 'Sunny', 2011, 2020, ['Petrol', 'Diesel']),
  v('nissan-gtr', 'Nissan', 'GT-R', 2012, 2025, ['Petrol']),

  // 13. Citroen
  v('citroen-c3', 'Citroen', 'C3', 2022, 2026, ['Petrol']),
  v('citroen-ec3', 'Citroen', 'eC3', 2023, 2026, ['EV']),
  v('citroen-c3-aircross', 'Citroen', 'Aircross', 2023, 2026, ['Petrol']),
  v('citroen-basalt', 'Citroen', 'Basalt', 2024, 2026, ['Petrol']),
  v('citroen-c5-aircross', 'Citroen', 'C5 Aircross', 2021, 2026, ['Diesel']),

  // 14. Jeep
  v('jeep-compass', 'Jeep', 'Compass', 2017, 2026, ['Petrol', 'Diesel']),
  v('jeep-meridian', 'Jeep', 'Meridian', 2022, 2026, ['Diesel']),
  v('jeep-wrangler', 'Jeep', 'Wrangler', 2016, 2026, ['Petrol', 'Plug-in Hybrid']),
  v('jeep-grand-cherokee', 'Jeep', 'Grand Cherokee', 2016, 2026, ['Petrol']),

  // 15. BYD
  v('byd-atto-3', 'BYD', 'Atto 3', 2022, 2026, ['EV']),
  v('byd-seal', 'BYD', 'Seal', 2024, 2026, ['EV']),
  v('byd-emax-7', 'BYD', 'eMAX 7', 2024, 2026, ['EV']),
  v('byd-dolphin', 'BYD', 'Dolphin', 2022, 2026, ['EV']),

  // 16. Force Motors & Isuzu
  v('force-gurkha', 'Force Motors', 'Gurkha', 2017, 2026, ['Diesel']),
  v('isuzu-vcross', 'Isuzu', 'D-Max V-Cross', 2016, 2026, ['Diesel']),
  v('isuzu-mux', 'Isuzu', 'MU-X', 2017, 2026, ['Diesel']),

  // 17. BMW
  v('bmw-2-series', 'BMW', '2 Series Gran Coupe', 2020, 2026, ['Petrol', 'Diesel']),
  v('bmw-3-series', 'BMW', '3 Series Gran Limousine', 2012, 2026, ['Petrol', 'Diesel']),
  v('bmw-5-series', 'BMW', '5 Series', 2010, 2026, ['Petrol', 'Diesel', 'Hybrid']),
  v('bmw-7-series', 'BMW', '7 Series', 2012, 2026, ['Petrol', 'Diesel', 'EV']),
  v('bmw-x1', 'BMW', 'X1', 2011, 2026, ['Petrol', 'Diesel', 'EV']),
  v('bmw-x3', 'BMW', 'X3', 2011, 2026, ['Petrol', 'Diesel']),
  v('bmw-x5', 'BMW', 'X5', 2010, 2026, ['Petrol', 'Diesel']),
  v('bmw-x7', 'BMW', 'X7', 2019, 2026, ['Petrol', 'Diesel']),
  v('bmw-ix1', 'BMW', 'iX1', 2023, 2026, ['EV']),
  v('bmw-i4', 'BMW', 'i4', 2022, 2026, ['EV']),
  v('bmw-m340i', 'BMW', 'M340i', 2021, 2026, ['Petrol']),
  v('bmw-z4', 'BMW', 'Z4', 2019, 2026, ['Petrol']),

  // 18. Mercedes-Benz
  v('mb-a-class', 'Mercedes-Benz', 'A-Class Limousine', 2021, 2026, ['Petrol', 'Diesel']),
  v('mb-c-class', 'Mercedes-Benz', 'C-Class', 2010, 2026, ['Petrol', 'Diesel']),
  v('mb-e-class', 'Mercedes-Benz', 'E-Class LWB', 2010, 2026, ['Petrol', 'Diesel']),
  v('mb-s-class', 'Mercedes-Benz', 'S-Class', 2010, 2026, ['Petrol', 'Diesel']),
  v('mb-gla', 'Mercedes-Benz', 'GLA', 2014, 2026, ['Petrol', 'Diesel']),
  v('mb-glc', 'Mercedes-Benz', 'GLC', 2016, 2026, ['Petrol', 'Diesel']),
  v('mb-gle', 'Mercedes-Benz', 'GLE', 2015, 2026, ['Petrol', 'Diesel']),
  v('mb-gls', 'Mercedes-Benz', 'GLS', 2016, 2026, ['Petrol', 'Diesel']),
  v('mb-eqa', 'Mercedes-Benz', 'EQA', 2024, 2026, ['EV']),
  v('mb-eqb', 'Mercedes-Benz', 'EQB', 2022, 2026, ['EV']),
  v('mb-eqs', 'Mercedes-Benz', 'EQS', 2022, 2026, ['EV']),
  v('mb-g-class', 'Mercedes-Benz', 'G-Class', 2018, 2026, ['Petrol', 'Diesel', 'EV']),

  // 19. Audi
  v('audi-a4', 'Audi', 'A4', 2010, 2026, ['Petrol', 'Diesel']),
  v('audi-a6', 'Audi', 'A6', 2011, 2026, ['Petrol', 'Diesel']),
  v('audi-a8l', 'Audi', 'A8 L', 2014, 2026, ['Petrol']),
  v('audi-q3', 'Audi', 'Q3', 2012, 2026, ['Petrol', 'Diesel']),
  v('audi-q5', 'Audi', 'Q5', 2010, 2026, ['Petrol', 'Diesel']),
  v('audi-q7', 'Audi', 'Q7', 2010, 2026, ['Petrol', 'Diesel']),
  v('audi-q8', 'Audi', 'Q8', 2020, 2026, ['Petrol']),
  v('audi-etron', 'Audi', 'Q8 e-tron', 2021, 2026, ['EV']),
  v('audi-s5', 'Audi', 'S5 Sportback', 2021, 2026, ['Petrol']),

  // 20. Volvo
  v('volvo-xc40', 'Volvo', 'XC40 Recharge', 2022, 2026, ['EV']),
  v('volvo-ex40', 'Volvo', 'EX40', 2024, 2026, ['EV']),
  v('volvo-xc60', 'Volvo', 'XC60', 2013, 2026, ['Petrol', 'Diesel', 'Hybrid']),
  v('volvo-xc90', 'Volvo', 'XC90', 2015, 2026, ['Petrol', 'Diesel', 'Hybrid']),
  v('volvo-s90', 'Volvo', 'S90', 2016, 2026, ['Petrol', 'Diesel']),

  // 21. Land Rover & Jaguar
  v('lr-evoque', 'Land Rover', 'Range Rover Evoque', 2012, 2026, ['Petrol', 'Diesel']),
  v('lr-discovery-sport', 'Land Rover', 'Discovery Sport', 2015, 2026, ['Petrol', 'Diesel']),
  v('lr-defender', 'Land Rover', 'Defender', 2020, 2026, ['Petrol', 'Diesel', 'Plug-in Hybrid']),
  v('lr-velar', 'Land Rover', 'Range Rover Velar', 2018, 2026, ['Petrol', 'Diesel']),
  v('lr-rr-sport', 'Land Rover', 'Range Rover Sport', 2014, 2026, ['Petrol', 'Diesel', 'Hybrid']),
  v('lr-range-rover', 'Land Rover', 'Range Rover', 2014, 2026, ['Petrol', 'Diesel', 'Hybrid']),
  v('jaguar-xe', 'Jaguar', 'XE', 2016, 2023, ['Petrol', 'Diesel']),
  v('jaguar-xf', 'Jaguar', 'XF', 2012, 2024, ['Petrol', 'Diesel']),
  v('jaguar-fpace', 'Jaguar', 'F-PACE', 2016, 2026, ['Petrol', 'Diesel']),
  v('jaguar-ipace', 'Jaguar', 'I-PACE', 2021, 2025, ['EV']),

  // 22. Porsche & Lexus & MINI
  v('porsche-macan', 'Porsche', 'Macan', 2014, 2026, ['Petrol', 'EV']),
  v('porsche-cayenne', 'Porsche', 'Cayenne', 2011, 2026, ['Petrol', 'Hybrid']),
  v('porsche-panamera', 'Porsche', 'Panamera', 2012, 2026, ['Petrol', 'Hybrid']),
  v('porsche-911', 'Porsche', '911 Carrera', 2012, 2026, ['Petrol']),
  v('porsche-taycan', 'Porsche', 'Taycan', 2021, 2026, ['EV']),
  v('lexus-es', 'Lexus', 'ES 300h', 2018, 2026, ['Hybrid']),
  v('lexus-nx', 'Lexus', 'NX 350h', 2018, 2026, ['Hybrid']),
  v('lexus-rx', 'Lexus', 'RX', 2017, 2026, ['Hybrid']),
  v('lexus-lx', 'Lexus', 'LX 500d', 2022, 2026, ['Diesel', 'Petrol']),
  v('mini-cooper', 'MINI', 'Cooper S', 2014, 2026, ['Petrol', 'EV']),
  v('mini-countryman', 'MINI', 'Countryman', 2014, 2026, ['Petrol', 'EV']),

  // 23. Legacy & Global Popular Brands (Ford, Chevrolet, Fiat, Mitsubishi, Tesla, Mazda, Subaru, Peugeot)
  v('ford-figo', 'Ford', 'Figo', 2010, 2021, ['Petrol', 'Diesel']),
  v('ford-aspire', 'Ford', 'Aspire', 2015, 2021, ['Petrol', 'Diesel']),
  v('ford-freestyle', 'Ford', 'Freestyle', 2018, 2021, ['Petrol', 'Diesel']),
  v('ford-ecosport', 'Ford', 'EcoSport', 2013, 2024, ['Petrol', 'Diesel']),
  v('ford-endeavour', 'Ford', 'Endeavour', 2009, 2021, ['Diesel']),
  v('ford-mustang', 'Ford', 'Mustang', 2015, 2026, ['Petrol', 'EV']),
  v('ford-f150', 'Ford', 'F-150', 2015, 2026, ['Petrol', 'Hybrid', 'EV']),
  v('chevrolet-beat', 'Chevrolet', 'Beat', 2010, 2017, ['Petrol', 'Diesel']),
  v('chevrolet-cruze', 'Chevrolet', 'Cruze', 2009, 2017, ['Diesel']),
  v('chevrolet-tavera', 'Chevrolet', 'Tavera', 2005, 2017, ['Diesel']),
  v('chevrolet-camaro', 'Chevrolet', 'Camaro', 2014, 2024, ['Petrol']),
  v('fiat-punto', 'Fiat', 'Punto Evo', 2009, 2019, ['Petrol', 'Diesel']),
  v('fiat-linea', 'Fiat', 'Linea', 2009, 2018, ['Petrol', 'Diesel']),
  v('mitsubishi-pajero-sport', 'Mitsubishi', 'Pajero Sport', 2012, 2022, ['Diesel']),
  v('mitsubishi-outlander', 'Mitsubishi', 'Outlander', 2010, 2026, ['Petrol', 'Plug-in Hybrid']),
  v('tesla-model-3', 'Tesla', 'Model 3', 2017, 2026, ['EV']),
  v('tesla-model-y', 'Tesla', 'Model Y', 2020, 2026, ['EV']),
  v('tesla-model-s', 'Tesla', 'Model S', 2014, 2026, ['EV']),
  v('tesla-model-x', 'Tesla', 'Model X', 2016, 2026, ['EV']),
  v('tesla-cybertruck', 'Tesla', 'Cybertruck', 2024, 2026, ['EV']),
  v('mazda-3', 'Mazda', 'Mazda3', 2014, 2026, ['Petrol']),
  v('mazda-cx5', 'Mazda', 'CX-5', 2014, 2026, ['Petrol', 'Diesel']),
  v('mazda-mx5', 'Mazda', 'MX-5 Miata', 2015, 2026, ['Petrol']),
  v('subaru-impreza', 'Subaru', 'Impreza', 2012, 2026, ['Petrol']),
  v('subaru-forester', 'Subaru', 'Forester', 2014, 2026, ['Petrol', 'Hybrid']),
  v('subaru-wrx', 'Subaru', 'WRX', 2015, 2026, ['Petrol']),
  v('peugeot-208', 'Peugeot', '208', 2015, 2026, ['Petrol', 'EV']),
  v('peugeot-3008', 'Peugeot', '3008', 2016, 2026, ['Petrol', 'Hybrid', 'EV']),

  // 24. Exotic & Superluxury Brands
  v('ferrari-roma', 'Ferrari', 'Roma', 2020, 2026, ['Petrol']),
  v('ferrari-296', 'Ferrari', '296 GTB', 2022, 2026, ['Plug-in Hybrid']),
  v('ferrari-purosangue', 'Ferrari', 'Purosangue', 2023, 2026, ['Petrol']),
  v('lamborghini-urus', 'Lamborghini', 'Urus', 2018, 2026, ['Petrol', 'Plug-in Hybrid']),
  v('lamborghini-huracan', 'Lamborghini', 'Huracan', 2014, 2024, ['Petrol']),
  v('lamborghini-revuelto', 'Lamborghini', 'Revuelto', 2024, 2026, ['Plug-in Hybrid']),
  v('rolls-royce-ghost', 'Rolls-Royce', 'Ghost', 2012, 2026, ['Petrol']),
  v('rolls-royce-cullinan', 'Rolls-Royce', 'Cullinan', 2018, 2026, ['Petrol']),
  v('rolls-royce-spectre', 'Rolls-Royce', 'Spectre', 2023, 2026, ['EV']),
  v('bentley-continental', 'Bentley', 'Continental GT', 2012, 2026, ['Petrol', 'Hybrid']),
  v('bentley-bentayga', 'Bentley', 'Bentayga', 2016, 2026, ['Petrol', 'Hybrid']),
  v('aston-martin-db12', 'Aston Martin', 'DB12', 2023, 2026, ['Petrol']),
  v('aston-martin-dbx', 'Aston Martin', 'DBX707', 2021, 2026, ['Petrol']),
  v('maserati-grecale', 'Maserati', 'Grecale', 2023, 2026, ['Petrol', 'EV']),
  v('maserati-levante', 'Maserati', 'Levante', 2017, 2025, ['Petrol', 'Diesel']),
];
