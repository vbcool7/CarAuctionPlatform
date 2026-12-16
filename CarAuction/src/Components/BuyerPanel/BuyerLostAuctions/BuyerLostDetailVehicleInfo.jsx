
import React from 'react';
import { formatLabel } from '../../../utils/formatters';

function BuyerLostDetailVehicleInfo({ vehicle }) {

    const details = [
        { label: 'Mileage', value: vehicle?.mileage || '-' },
        { label: 'Body Type', value: formatLabel(vehicle?.bodyType) || '-' },
        { label: 'Engine', value: formatLabel(vehicle?.engine) || '-' },
        { label: 'Fuel Type', value: formatLabel(vehicle?.fuelType) || '-' },
        { label: 'Transmission', value: formatLabel(vehicle?.transmission) || '-' },
        { label: 'Drive Type', value: formatLabel(vehicle?.drivetrain) || '-' },
        { label: 'Exterior Color', value: formatLabel(vehicle?.exteriorColor) || '-' },
        { label: 'Interior Color', value: formatLabel(vehicle?.interiorColor) || '-' },
        { label: 'Condition', value: formatLabel(vehicle?.overallCondition) || '-' },
        { label: 'Title Status', value: formatLabel(vehicle?.titleStatus) || '-' },
    ];

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#0B1E3D] mb-6 tracking-tighter">
                Vehicle Details
                </h2>

            {/* 2 Column Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                {details.map((item, index) => (
                    <div
                        key={index}
                        className="flex justify-between border-b border-slate-50 pb-3">
                        <span className="text-slate-500 text-sm">{item.label}</span>
                        <span className="font-semibold text-[#0B1E3D] text-sm text-right">
                            {item.value}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default BuyerLostDetailVehicleInfo;