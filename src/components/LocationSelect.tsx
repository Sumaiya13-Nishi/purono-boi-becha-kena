"use client";

import { useState } from "react";
import { DIVISIONS, LOCATIONS } from "@/lib/constants";

/** Division + dependent district dropdowns. Works inside plain GET/POST forms. */
export function LocationSelect({
  defaultDivision = "",
  defaultDistrict = "",
  allowAny = false,
}: {
  defaultDivision?: string;
  defaultDistrict?: string;
  /** Adds an "All" option, used for search filters. */
  allowAny?: boolean;
}) {
  const [division, setDivision] = useState(defaultDivision);
  const districts = division ? LOCATIONS[division] ?? [] : [];

  return (
    <>
      <div>
        <label className="label" htmlFor="division">Division</label>
        <select
          id="division"
          name="division"
          className="input"
          required={!allowAny}
          value={division}
          onChange={(e) => setDivision(e.target.value)}
        >
          <option value="">{allowAny ? "All Bangladesh" : "Select division"}</option>
          {DIVISIONS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="district">District</label>
        <select
          id="district"
          name="district"
          className="input"
          required={!allowAny}
          disabled={!division}
          defaultValue={defaultDistrict}
          key={division}
        >
          <option value="">{allowAny ? "All districts" : "Select district"}</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>
    </>
  );
}
