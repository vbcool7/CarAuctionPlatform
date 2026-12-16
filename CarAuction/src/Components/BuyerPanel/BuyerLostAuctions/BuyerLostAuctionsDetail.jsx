import React from 'react';

import PageLoader from '../../SharedComponents/PageLoader';
import VehicleGallery from '../../VehicleGallery';
import DetailTabs from '../../DetailTabs';
import { useGetLostAuctionDetail } from '../../../hook/useAuction';
import { formatLabel, formatPrice } from '../../../utils/formatters';

const fmtDateTime = (d) => (d
    ? new Date(d).toLocaleString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Dubai',
    })
    : null);

const label = (v) => (v ? formatLabel(v) : null);
const makeName = (v) => (v && v.length <= 3 ? v.toUpperCase() : label(v));

function InfoGrid({ rows }) {
    const visible = rows.filter(([, value]) => value !== null && value !== undefined && value !== '');
    if (!visible.length) return <p className="text-sm text-slate-400">No details available.</p>;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {visible.map(([name, value]) => (
                <div key={name} className="flex justify-between gap-4 py-2 border-b border-slate-100 text-sm">
                    <span className="text-slate-500">{name}</span>
                    <span className="font-semibold text-[#0B1E3D] text-right">{value}</span>
                </div>
            ))}
        </div>
    );
}

function Card({ title, children }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[#0B1E3D] mb-3">{title}</h3>
            {children}
        </div>
    );
}

function BuyerLostAuctionsDetail({ lostId, setCurrentPage }) {

    const { data, isLoading, isError, error } = useGetLostAuctionDetail(lostId);

    const backBtn = (
        <button
            onClick={() => setCurrentPage('lost-auctions')}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-[#0B1E3D] mb-4">
            ← Back to Lost Auctions
        </button>
    );

    if (isLoading) {
        return <PageLoader title="Loading auction details..." subtitle="Fetching the final result" />;
    }

    if (isError || !data?.vehicle) {
        return (
            <div className="p-6">
                <p className="text-sm text-slate-500 mb-3">
                    {error?.response?.data?.message || 'Vehicle details not found.'}
                </p>
                {backBtn}
            </div>
        );
    }

    const { vehicle, myBids = [], yourBid, winningBid, resultLabel } = data;

    const title = [vehicle.year, makeName(vehicle.make), vehicle.model, vehicle.trim].filter(Boolean).join(' ');
    const mileage = vehicle.mileage != null ? `${Number(vehicle.mileage).toLocaleString('en-US')} km` : null;
    const topLabel = vehicle.auctionStatus === 'sold' ? 'Winning Bid' : 'Highest Bid';
    const hasTopBid = Number(winningBid) > 0;
    const difference = hasTopBid ? Number(winningBid) - Number(yourBid) : 0;

    const tabs = [
        {
            key: 'overview',
            label: 'Overview',
            content: (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-sm font-bold text-[#0B1E3D] mb-2">
                            Vehicle Description
                        </h3>

                        <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                            {vehicle.vehicleDescription || 'No description provided.'}
                        </p>
                    </div>

                    {/* Vehicle Highlights */}
                    <div>
                        <h3 className="text-sm font-bold text-[#0B1E3D] mb-3">
                            Vehicle Highlights
                        </h3>

                        <InfoGrid rows={[
                            ['Vehicle Type', label(vehicle.vehicleType)],
                            [
                                'Location',
                                [label(vehicle.emirate), vehicle.city]
                                    .filter(Boolean)
                                    .join(', ') || 'N/A'
                            ],
                        ]} />
                    </div>

                    {/* Auction Information */}
                    <div>
                        <h3 className="text-sm font-bold text-[#0B1E3D] mb-3">
                            Auction Information
                        </h3>

                        <InfoGrid rows={[
                            ['Price Type', label(vehicle.priceType)],
                            [
                                vehicle.priceType === 'fixed_price'
                                    ? 'Buy Now Price'
                                    : vehicle.currentBid != null
                                        ? 'Highest Bid'
                                        : 'Starting Bid',
                                (() => {
                                    const price = vehicle.priceType === 'fixed_price'
                                        ? vehicle.buyNowPrice
                                        : vehicle.currentBid ?? vehicle.startingBidPrice;

                                    return price != null
                                        ? `AED ${price.toLocaleString()}`
                                        : 'N/A';
                                })()
                            ],
                            ['Auction Result', label(vehicle.resultLabel)],
                            [
                                'Auction Ended',
                                vehicle.auctionEndDateTime
                                    ? new Date(vehicle.auctionEndDateTime).toLocaleString('en-AE')
                                    : 'N/A'
                            ],
                        ]} />
                    </div>

                </div>
            ),
        },

        {
            key: 'specifications',
            label: 'Specifications',
            content: (
                <InfoGrid rows={[
                    ['Make', makeName(vehicle.make)],
                    ['Model', vehicle.model],
                    ['Year', vehicle.year],
                    ['Trim', vehicle.trim],
                    ['Body Type', label(vehicle.bodyType)],
                    ['Mileage', mileage],
                    ['Transmission', label(vehicle.transmission)],
                    ['Fuel Type', label(vehicle.fuelType)],
                    ['Drivetrain', vehicle.drivetrain?.toUpperCase()],
                    ['Engine Size', vehicle.engineSize],
                    ['Cylinders', vehicle.cylinders],
                    ['Exterior Color', label(vehicle.exteriorColor)],
                    ['Interior Color', label(vehicle.interiorColor)],
                ]} />
            ),
        },

        {
            key: 'condition',
            label: 'Condition Report',
            content: (
                <InfoGrid rows={[
                    ['Overall Condition', label(vehicle.overallCondition)],
                    ['Mechanical Condition', label(vehicle.mechanicalCondition)],
                    ['Interior Condition', label(vehicle.interiorCondition)],
                    ['Exterior Condition', label(vehicle.exteriorCondition)],
                    ['Tires Condition', label(vehicle.tiresCondition)],
                    ['Title Status', label(vehicle.titleStatus)],
                    ['Accident History', label(vehicle.accidentHistory)],
                ]} />
            ),
        },
    ];

    return (
        <div className="pb-6">
            {backBtn}

            {/* Header */}
            <div className="mb-6 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl font-extrabold text-[#0B1E3D]">{title}</h1>
                    <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide">
                        {vehicle.listingId}
                    </span>
                    <span className="bg-red-50 text-red-600 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide">
                        {resultLabel}
                    </span>
                </div>
                <p className="text-sm text-slate-500 font-medium">
                    {[mileage, label(vehicle.transmission), label(vehicle.fuelType), label(vehicle.bodyType)]
                        .filter(Boolean).join(' • ')}
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                {/* left */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                    <VehicleGallery
                        images={vehicle.images?.map((img) => img.url) || []}
                        video={null}
                    />
                    <DetailTabs tabs={tabs} defaultTab="overview" />
                </div>

                {/* right */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    <Card title="Auction Result">
                        <ResultList rows={[
                            ['Your Highest Bid', formatPrice(yourBid)],
                            [topLabel, hasTopBid ? formatPrice(winningBid) : null],
                            ['Difference', difference > 0 ? formatPrice(difference) : null],
                            ['Starting Bid', vehicle.startingBidPrice ? formatPrice(vehicle.startingBidPrice) : null],
                            ['Ended On', fmtDateTime(vehicle.auctionEndDateTime)],
                        ]} />
                    </Card>

                    <Card title="Your Bid">
                        {myBids.map((bid) => (
                            <div key={bid._id} className="flex justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
                                <div>
                                    <p className="text-sm font-semibold text-[#0B1E3D]">{formatPrice(bid.amount)}</p>
                                    <p className="text-[11px] text-slate-400">{fmtDateTime(bid.createdAt)}</p>
                                </div>
                                <span className="text-[11px] font-semibold text-slate-500">{label(bid.status)}</span>
                            </div>
                        ))}
                    </Card>

                    <Card title="Seller">
                        <p className="text-sm font-semibold text-[#0B1E3D]">{vehicle.sellerBusinessName || 'Not Applicable'}</p>
                        <p className="text-xs text-slate-500">{label(vehicle.emirate)}</p>
                    </Card>
                </div>
            </div>
        </div>
    );
}

// sidebar me ek column wali list
function ResultList({ rows }) {
    return rows
        .filter(([, value]) => value)
        .map(([name, value]) => (
            <div key={name} className="flex justify-between gap-4 py-2 border-b border-slate-100 last:border-0 text-sm">
                <span className="text-slate-500">{name}</span>
                <span className="font-semibold text-[#0B1E3D] text-right">{value}</span>
            </div>
        ));
}

export default BuyerLostAuctionsDetail;