
import React from 'react';
import VehicleList from '../Components/VehicleList';
import VehicleListFilter from '../Components/VehicleListFilter';
import Breadcrumbs from '../Components/Breadcrumbs';
import SmartSearch from '../Components/SmartSearch';
import { CompareBar } from '../Components/CompareBar';

const breadcrumbItems = [
  { label: 'Home', path: '/' },
  { label: 'Vehicle List' }
];

function VehicleListingPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6">
      {/* ========= breadcrumb ========= */}
      <div className="pt-3">
        <Breadcrumbs items={breadcrumbItems} />

        <SmartSearch />
      </div>

      {/* ========= filter / list ========= */}
      <div className="w-full flex flex-col lg:flex-row items-start gap-4 lg:gap-6 mt-8">
        <div className="w-auto lg:w-[30%] shrink-0">
          <VehicleListFilter />
        </div>

        <div className="w-full lg:w-[70%] min-w-0">
          <VehicleList />
        </div>
      </div>
        
      {/* ========= compare cehicles ========= */}
      <CompareBar />
    </div>
  );
}

export default VehicleListingPage;