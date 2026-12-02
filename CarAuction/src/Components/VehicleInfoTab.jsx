
import { makeLabel } from "../utils/makeLabels";
import { motion } from "framer-motion";

const RowData = ({ label, value, index = 0 }) => {
  const hasValue = value !== undefined && value !== null && value !== "";

  return (
    <motion.div
      initial={{ opacity: 0, x: -6 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        type: "spring",
        stiffness: 330,
        damping: 26,
        delay: Math.min(index * 0.025, 0.2),
      }}
      className="flex min-w-0 items-start justify-between gap-3 border-b border-slate-100 py-2 text-xs last:border-b-0 sm:gap-4 sm:py-2.5 sm:text-sm"
    >
      <span className="shrink-0 font-medium text-slate-500">{label}</span>

      <span
        className={`min-w-0 max-w-[60%] text-right font-semibold break-words sm:max-w-[58%] ${hasValue ? "text-[#0B1E3D]" : "font-normal text-slate-400"
          }`}
      >
        {hasValue ? value : "—"}
      </span>
    </motion.div>
  );
};

const formatLabel = (value) => {
  if (!value) return null;

  return String(value)
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const SpecGroupCard = ({ title, count, index = 0, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: "some" }}
    transition={{
      type: "spring",
      stiffness: 290,
      damping: 24,
      delay: index * 0.05,
    }}
    whileHover={{ y: -2 }}
    className="min-w-0 rounded-2xl border border-slate-200/75 bg-slate-50/55 p-3.5 transition-colors duration-200 hover:border-slate-300/80 hover:bg-white sm:p-5"
  >
    <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="h-3.5 w-1 shrink-0 rounded-full bg-[#D97706]" />
        <h3 className="truncate text-xs font-bold tracking-wider text-[#0B1E3D] uppercase">
          {title}
        </h3>
      </div>

      {count != null && (
        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200/70">
          {count}
        </span>
      )}
    </div>

    <div className="min-w-0">{children}</div>
  </motion.div>
);

function VehicleInfoTab({ vehicle }) {

  if (!vehicle) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className="rounded-2xl border border-dashed border-slate-200/80 bg-slate-50/50 py-8 text-center"
      >
        <p className="text-sm font-medium text-slate-500">
          Vehicle details are not available.
        </p>
      </motion.div>
    );
  }

  const {
    make, model, year, trim, vin, mileage, vehicleType, bodyType, fuelType, transmission, drivetrain, exteriorColor,
    interiorColor, country, emirate, city, zipCode, titleStatus, accidentHistory, vehicleDescription, engineSize, cylinders,
    doors, seats
  } = vehicle;

  const isBike = vehicleType === "motorcycle";

  const basicRows = [
    { label: "Make", value: makeLabel(make) },
    { label: "Model", value: formatLabel(model) },
    { label: "Year", value: year },
    { label: "Trim", value: formatLabel(trim) },
    { label: "Vehicle Type", value: formatLabel(vehicleType) },
    { label: "Body Type", value: formatLabel(bodyType), bikeHide: true },
    { label: "Exterior Color", value: formatLabel(exteriorColor) },
    { label: "Interior Color", value: formatLabel(interiorColor), bikeHide: true },
    { label: "Title Status", value: formatLabel(titleStatus) },
    { label: "Accident History", value: formatLabel(accidentHistory) },
  ];

  const technicalRows = [
    { label: "Fuel Type", value: formatLabel(fuelType) },
    { label: "Transmission", value: formatLabel(transmission) },
    { label: "Drivetrain", value: formatLabel(drivetrain), bikeHide: true },
    {
      label: "Mileage",
      value:
        mileage != null
          ? `${Number(mileage).toLocaleString("en-US")} km`
          : null,
    },
    { label: "Engine Size", value: formatLabel(engineSize) },
    { label: "Cylinders", value: cylinders },
    { label: "Doors", value: doors, bikeHide: true },
    { label: "Seats", value: seats, bikeHide: true },
  ];

  const locationRows = [
    { label: "Country", value: formatLabel(country) },
    { label: "Emirate", value: formatLabel(emirate) },
    { label: "City", value: formatLabel(city) },
    { label: "Zip Code", value: zipCode },
  ];

  const visible = (rows) => rows.filter((r) => !(isBike && r.bikeHide));

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-2">

      {/* Basic Details */}
      <SpecGroupCard title="Basic Details" count={visible(basicRows).length} index={0}>
        {visible(basicRows).map((row, idx) => (
          <RowData
            key={row.label}
            label={row.label}
            value={row.value}
            index={idx}
          />
        ))}
      </SpecGroupCard>

      {/* Right Column: Technical Details + Location + Description */}
      <div className="flex min-w-0 flex-col gap-3.5 sm:gap-4">
        <SpecGroupCard
          title="Technical Details"
          count={visible(technicalRows).length}
          index={1}
        >
          {visible(technicalRows).map((row, idx) => (
            <RowData
              key={row.label}
              label={row.label}
              value={row.value}
              index={idx}
            />
          ))}
        </SpecGroupCard>

        <SpecGroupCard title="Location" count={visible(locationRows).length} index={2}>
          {visible(locationRows).map((row, idx) => (
            <RowData
              key={row.label}
              label={row.label}
              value={row.value}
              index={idx}
            />
          ))}
        </SpecGroupCard>
      </div>
    </div>
  );
}

export default VehicleInfoTab;