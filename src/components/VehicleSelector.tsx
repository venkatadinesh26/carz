import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CarFront, RotateCcw, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface VehicleSelectorProps {
  compact?: boolean;
  onApply?: () => void;
}

export const VehicleSelector: React.FC<VehicleSelectorProps> = ({ compact = false, onApply }) => {
  const { vehicles, selectedVehicle, setSelectedVehicle, clearSelectedVehicle } = useStore();
  const navigate = useNavigate();

  const makes = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.make))).sort(),
    [vehicles]
  );

  const modelsForMake = useMemo(
    () =>
      vehicles
        .filter((v) => !selectedVehicle.make || v.make === selectedVehicle.make)
        .map((v) => v.model)
        .sort(),
    [vehicles, selectedVehicle.make]
  );

  const activeVehicleRecord = useMemo(
    () =>
      vehicles.find(
        (v) => v.make === selectedVehicle.make && v.model === selectedVehicle.model
      ),
    [vehicles, selectedVehicle.make, selectedVehicle.model]
  );

  const yearsForModel = useMemo(() => {
    if (activeVehicleRecord) return [...activeVehicleRecord.years].sort((a, b) => b - a);
    return [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];
  }, [activeVehicleRecord]);

  const fuelsForModel = useMemo(() => {
    if (activeVehicleRecord) return activeVehicleRecord.fuelTypes;
    return ['Petrol', 'Diesel', 'CNG', 'Hybrid', 'EV'];
  }, [activeVehicleRecord]);

  const handleFindParts = (e: React.FormEvent) => {
    e.preventDefault();
    if (onApply) {
      onApply();
    } else {
      navigate('/products');
    }
  };

  return (
    <form
      onSubmit={handleFindParts}
      className={`bg-white border border-slate-200 rounded-xl shadow-sm ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <CarFront className="w-5 h-5 text-orange-600 shrink-0" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Select Your Vehicle for Verified Compatibility
            </h2>
            {!compact && (
              <p className="text-xs text-slate-500">
                Match spare parts across {makes.length} car brands & {vehicles.length} real-world models by year and fuel type.
              </p>
            )}
          </div>
        </div>
        {selectedVehicle.make && (
          <button
            type="button"
            onClick={clearSelectedVehicle}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-orange-600 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Vehicle
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Car Brand</label>
          <select
            value={selectedVehicle.make}
            onChange={(e) =>
              setSelectedVehicle({
                make: e.target.value,
                model: '',
                year: '',
                fuelType: '',
              })
            }
            className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">All Manufacturers</option>
            {makes.map((make) => (
              <option key={make} value={make}>
                {make}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Car Model</label>
          <select
            value={selectedVehicle.model}
            disabled={!selectedVehicle.make}
            onChange={(e) =>
              setSelectedVehicle({
                ...selectedVehicle,
                model: e.target.value,
                year: '',
                fuelType: '',
              })
            }
            className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Select Model</option>
            {modelsForMake.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Manufacturing Year</label>
          <select
            value={selectedVehicle.year}
            disabled={!selectedVehicle.model}
            onChange={(e) =>
              setSelectedVehicle({
                ...selectedVehicle,
                year: e.target.value ? Number(e.target.value) : '',
              })
            }
            className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Any Year</option>
            {yearsForModel.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Fuel Type</label>
          <select
            value={selectedVehicle.fuelType}
            disabled={!selectedVehicle.model}
            onChange={(e) =>
              setSelectedVehicle({
                ...selectedVehicle,
                fuelType: e.target.value,
              })
            }
            className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Any Fuel</option>
            {fuelsForModel.map((fuel) => (
              <option key={fuel} value={fuel}>
                {fuel}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Find Compatible Parts
          </button>
        </div>
      </div>
    </form>
  );
};
