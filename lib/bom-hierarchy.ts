import { CarName, MainLocation } from "./types";

export interface BomPartLine {
  partNumber: string;
  description: string;
  qty: number;
  dnb: "Used" | "UsedRepairReturn" | "Regular" | "Reconditioned";
}

export interface ChildIdItem {
  childId: string;
  sowCode: string;
  title: string;
  subLocation: string;
  parts: BomPartLine[];
}

export interface MotherIdSection {
  motherId: string;
  carName: CarName;
  sectionName: MainLocation;
  sectionCode: string;
  sowTitle: string;
  children: ChildIdItem[];
  directParts?: BomPartLine[];
}

export interface ConsolidatedBomUnit {
  unitKey: string;
  partNumber: string;
  description: string;
  dnb: BomPartLine["dnb"];
  motherId: string;
  childId?: string;
  childTitle?: string;
  subLocation: string;
  unitIndex: number;
  unitTotal: number;
}

// Hardcoded from Ali's fsd.xlsx (Sheet2, SOW, BOM, and Parts List).
// Includes both Mother IDs WITH Child IDs (opens Step 2 multi-select)
// and Mother IDs WITHOUT Child IDs (skips Step 2 directly to Step 3 BOM).
export const MOTHER_ID_SECTIONS: MotherIdSection[] = [
  // =========================================================================
  // CHATEAU - Mother IDs WITH Child IDs
  // =========================================================================
  {
    motherId: "510",
    carName: "CHATEAU",
    sectionName: "Bedroom A",
    sectionCode: "BR-A",
    sowTitle: "Stripping Bedroom A (CHA)",
    children: [
      {
        childId: "108",
        sowCode: "95100108",
        title: "Removal of Toilet Shrouds, Seats & Modules",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-7058-U",
            description: "SHROUD FOR TOILET ASSEMBLY HEP 1 VIA #449258R (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7059-U",
            description: "PLASTIC TOILET SEAT WHITE WITH OPEN FRONT NO COVER VIA #403784 (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7001-U",
            description: "Toilet System EVAC HEP1 VIA #449275R module W/O Shroud (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "109",
        sowCode: "95100109",
        title: "Removal of Bedroom Mattresses",
        subLocation: "Berth",
        parts: [
          {
            partNumber: "M-220-0458-URR",
            description: "MATTRESS, DRAWING ROOM SOFA (CHATEAU) (Used RepairReturn)",
            qty: 1,
            dnb: "UsedRepairReturn",
          },
          {
            partNumber: "M-220-0459-URR",
            description: "MATTRESS, BEDROOM UPPER/LOWER BERTH (CHATEAU, MANOR) (Used RepairReturn)",
            qty: 1,
            dnb: "UsedRepairReturn",
          },
          {
            partNumber: "M-220-0462-URR",
            description: "MATTRESS, UPPER BERTH UNDERPAD (CHATEAU, MANOR) (Used RepairReturn)",
            qty: 1,
            dnb: "UsedRepairReturn",
          },
        ],
      },
      {
        childId: "110",
        sowCode: "95100110",
        title: "Removal of Toilet Flush Button",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-2228-U",
            description: "Toilet Flush Button Sleeper (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "112",
        sowCode: "95100112",
        title: "Removal of Toilet Accessories & Grab Handles",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-7064-U",
            description: "BEDROOM TOILET, TOILET PAPER HOLDER (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7065-U",
            description: "BEDROOM TOILET, GRAB HANDLE (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-0659-U",
            description: "DO NOT FLUSH WARNING PLATE, HEP 1 (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "125",
        sowCode: "95100125",
        title: "Removal of Chairs & Ladders",
        subLocation: "Ladder & Seating",
        parts: [
          {
            partNumber: "M-220-0424-U",
            description: "FOLDING CHAIR MODEL CP (CHATEAU) (Used)",
            qty: 2,
            dnb: "Used",
          },
          {
            partNumber: "M-370-2346-U",
            description: "LADDER ASSY, UPPER BERTH BEDROOM (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "127",
        sowCode: "95100127",
        title: "Removal of Art Frames, Hooks & Boxes",
        subLocation: "Interior Accessories",
        parts: [
          {
            partNumber: "M-350-5789-U",
            description: "BEDROOM, ARTWORK (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-350-0528-U",
            description: "SIGN DECAL FOR EMERGENCY HAMMER BOX SIZE 3.25 X 6.5 IN. VIA P/N 452400",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-350-5784-U",
            description: "BEDROOM, COAT HOOK RETRACTABLE (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-350-5785-U",
            description: "BEDROOM, CLOTHES HANGER HOOK RETRACTABLE (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "128",
        sowCode: "95100128",
        title: "Removal of Window Blinds",
        subLocation: "Window",
        parts: [
          {
            partNumber: "M-100-5254-U",
            description: "RIGHT ALUMINUM TRIM LG=31.125 IN (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-100-5255-U",
            description: "LEFT ALUMINUM TRIM LG=31.125 IN (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-100-5248-U",
            description: "BLIND ASSEMBLY SYSTEM LG=65 IN, HEP1 (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "129",
        sowCode: "95100129",
        title: "Removal of Seat Cushions",
        subLocation: "Sofa",
        parts: [
          {
            partNumber: "M-220-0433-U",
            description: "Sofa, backrest cushion, Chateau (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-220-0434-U",
            description: "Sofa, bottom cushion, Chateau (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "136",
        sowCode: "95100136",
        title: "Removal of Bedroom Doors",
        subLocation: "Door",
        parts: [
          {
            partNumber: "M-370-2348-U",
            description: "BEDROOM MAIN DOOR (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-370-2349-U",
            description: "BEDROOM TOILET DOOR (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-370-2350-U",
            description: "BEDROOM A, CABINET DOOR (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "148",
        sowCode: "95100148",
        title: "Removal of Light Fixtures",
        subLocation: "Lights",
        parts: [
          {
            partNumber: "M-470-5165-U",
            description: "Light fixture type H (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-470-5166-U",
            description: "Light fixture type S (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-470-5167-U",
            description: "Light fixture type J (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-470-5168-U",
            description: "Light fixture type E (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
    ],
  },
  {
    motherId: "511",
    carName: "CHATEAU",
    sectionName: "Bedroom B",
    sectionCode: "BR-B",
    sowTitle: "Stripping Bedroom B (CHA)",
    children: [
      {
        childId: "108",
        sowCode: "95110108",
        title: "Removal of Toilet Shrouds, Seats & Modules",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-7058-U",
            description: "SHROUD FOR TOILET ASSEMBLY HEP 1 VIA #449258R (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7059-U",
            description: "PLASTIC TOILET SEAT WHITE WITH OPEN FRONT NO COVER VIA #403784 (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7001-U",
            description: "Toilet System EVAC HEP1 VIA #449275R module W/O Shroud (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "110",
        sowCode: "95110110",
        title: "Removal of Toilet Flush Button",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-2228-U",
            description: "Toilet Flush Button Sleeper (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "125",
        sowCode: "95110125",
        title: "Removal of Chairs & Ladders",
        subLocation: "Ladder & Seating",
        parts: [
          {
            partNumber: "M-220-0424-U",
            description: "FOLDING CHAIR MODEL CP (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-370-2346-U",
            description: "LADDER ASSY, UPPER BERTH BEDROOM (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "128",
        sowCode: "95110128",
        title: "Removal of Window Blinds",
        subLocation: "Window",
        parts: [
          {
            partNumber: "M-100-5248-U",
            description: "BLIND ASSEMBLY SYSTEM LG=65 IN, HEP1 (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "136",
        sowCode: "95110136",
        title: "Removal of Bedroom Doors",
        subLocation: "Door",
        parts: [
          {
            partNumber: "M-370-2348-U",
            description: "BEDROOM MAIN DOOR (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-370-2349-U",
            description: "BEDROOM TOILET DOOR (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
    ],
  },
  {
    motherId: "514",
    carName: "CHATEAU",
    sectionName: "Double Berth 1",
    sectionCode: "DB-1",
    sowTitle: "Stripping Double Berth 1 (CHA)",
    children: [
      {
        childId: "125",
        sowCode: "95140125",
        title: "Removal of Berth Ladders",
        subLocation: "Upper bed",
        parts: [
          {
            partNumber: "M-370-2347-URR",
            description: "BERTH LADDER ASSEMBLY, OPEN SECTION (CHATEAU) (Used RepairReturn)",
            qty: 1,
            dnb: "UsedRepairReturn",
          },
        ],
      },
      {
        childId: "126",
        sowCode: "95140126",
        title: "Removal of Interior Privacy Drapes",
        subLocation: "Lower bed",
        parts: [
          {
            partNumber: "M-220-0480-U",
            description: "PRIVACY CURTAIN & TRACK SET, DOUBLE BERTH (CHATEAU) (Used)",
            qty: 2,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "128",
        sowCode: "95140128",
        title: "Removal of Window Blinds",
        subLocation: "Lower bed",
        parts: [
          {
            partNumber: "M-100-5248-U",
            description: "BLIND ASSEMBLY SYSTEM LG=65 IN, HEP1 (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "129",
        sowCode: "95140129",
        title: "Removal of Seat Cushions",
        subLocation: "Lower bed",
        parts: [
          {
            partNumber: "M-220-0441-U",
            description: "OPEN SECTION SEAT BACKREST CUSHION (CHATEAU) (Used)",
            qty: 2,
            dnb: "Used",
          },
          {
            partNumber: "M-220-0442-U",
            description: "OPEN SECTION SEAT BOTTOM CUSHION (CHATEAU) (Used)",
            qty: 2,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "148",
        sowCode: "95140148",
        title: "Removal of Light Fixtures",
        subLocation: "Upper bed",
        parts: [
          {
            partNumber: "M-470-5165-U",
            description: "Light fixture type H, Berth reading lamp (Used)",
            qty: 2,
            dnb: "Used",
          },
        ],
      },
    ],
  },
  {
    motherId: "517",
    carName: "CHATEAU",
    sectionName: "Roomette 1",
    sectionCode: "RO-1",
    sowTitle: "Stripping Roomette 1 (CHA)",
    children: [
      {
        childId: "108",
        sowCode: "95170108",
        title: "Removal of Toilet Shrouds, Seats & Modules",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-7058-U",
            description: "SHROUD FOR TOILET ASSEMBLY HEP 1 VIA #449258R (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7059-U",
            description: "PLASTIC TOILET SEAT WHITE WITH OPEN FRONT NO COVER VIA #403784 (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7001-U",
            description: "Toilet System EVAC HEP1 VIA #449275R module W/O Shroud (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "110",
        sowCode: "95170110",
        title: "Removal of Toilet Flush Button",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-2228-U",
            description: "Toilet Flush Button Sleeper (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "129",
        sowCode: "95170129",
        title: "Removal of Roomette Seat Cushions",
        subLocation: "Storage",
        parts: [
          {
            partNumber: "M-220-0463-URR",
            description: "MATTRESS, ROOMETTE UPPER (CHATEAU) (Used RepairReturn)",
            qty: 1,
            dnb: "UsedRepairReturn",
          },
          {
            partNumber: "M-220-0464-URR",
            description: "MATTRESS, ROOMETTE LOWER (CHATEAU) (Used RepairReturn)",
            qty: 1,
            dnb: "UsedRepairReturn",
          },
        ],
      },
      {
        childId: "137",
        sowCode: "95170137",
        title: "Removal of Roomette Doors",
        subLocation: "Storage",
        parts: [
          {
            partNumber: "M-370-2355-U",
            description: "ROOMETTE SLIDING DOOR ASSEMBLY (CHATEAU) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "148",
        sowCode: "95170148",
        title: "Removal of Light Fixtures",
        subLocation: "Storage",
        parts: [
          {
            partNumber: "M-470-5165-U",
            description: "Light fixture type H (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-470-5166-U",
            description: "Light fixture type S (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
    ],
  },
  {
    motherId: "579",
    carName: "CHATEAU",
    sectionName: "Women's Washroom",
    sectionCode: "WW-0",
    sowTitle: "Women's Public Washroom (CHA)",
    children: [
      {
        childId: "108",
        sowCode: "95790108",
        title: "Removal of Toilet Shrouds, Seats & Modules",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-7058-U",
            description: "SHROUD FOR TOILET ASSEMBLY HEP 1 VIA #449258R (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7001-U",
            description: "Toilet System EVAC HEP1 VIA #449275R module W/O Shroud (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "110",
        sowCode: "95790110",
        title: "Removal of Toilet Flush Button",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-2228-U",
            description: "Toilet Flush Button Sleeper (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "148",
        sowCode: "95790148",
        title: "Removal of Washroom Light Fixtures",
        subLocation: "Ceiling",
        parts: [
          {
            partNumber: "M-470-5182-U",
            description: "Light fixture type D, Vanity mirror light (Used)",
            qty: 2,
            dnb: "Used",
          },
        ],
      },
    ],
  },
  {
    motherId: "582",
    carName: "CHATEAU",
    sectionName: "Electrical Locker",
    sectionCode: "EL-0",
    sowTitle: "Electrical Locker (CHA)",
    children: [
      {
        childId: "168",
        sowCode: "95820168",
        title: "Removal of Battery Charger",
        subLocation: "Cabinet",
        parts: [
          {
            partNumber: "M-490-0896",
            description: "Battery Charger / LVPS Schaefer #K1836, VIA #461921N",
            qty: 1,
            dnb: "Regular",
          },
        ],
      },
      {
        childId: "170",
        sowCode: "95820170",
        title: "Removal of Status Indicator Panel",
        subLocation: "Cabinet",
        parts: [
          {
            partNumber: "M-160-0609",
            description: "Status Indicating Panel",
            qty: 1,
            dnb: "Regular",
          },
        ],
      },
      {
        childId: "538",
        sowCode: "95820538",
        title: "Removal of 480V Transfer Switch Panel",
        subLocation: "Cabinet",
        parts: [
          {
            partNumber: "M-160-0608",
            description: "Transfer Relay Panel, 480V",
            qty: 1,
            dnb: "Regular",
          },
        ],
      },
      {
        childId: "589",
        sowCode: "95820589",
        title: "Remove HVAC Back & Front Panels",
        subLocation: "Cabinet",
        parts: [
          {
            partNumber: "M-490-2118-U",
            description: "ELECTRICAL LOCKER HVAC CONTROL BACK PANEL (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-490-2119-U",
            description: "ELECTRICAL LOCKER HVAC CONTROL FRONT PANEL (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CHATEAU - Mother IDs WITHOUT Child IDs (Skips Step 2 directly to BOM)
  // =========================================================================
  {
    motherId: "206",
    carName: "CHATEAU",
    sectionName: "Battery Box",
    sectionCode: "BB-A",
    sowTitle: "Removal of Battery Boxes",
    children: [],
    directParts: [
      {
        partNumber: "M-430-0179-U",
        description: "HEP-1 BATTERY BOX ASSEMBLY A-END LEFT SIDE (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-430-0180-U",
        description: "HEP-1 BATTERY BOX ASSEMBLY B-END LEFT SIDE (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-430-0181-U",
        description: "HEP-1 BATTERY BOXES INTER PIPING (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-160-0607-U",
        description: "Fuse compartment covers for the battery box (Used)",
        qty: 2,
        dnb: "Used",
      },
      {
        partNumber: "M-430-0256-URR",
        description: "Lead-Acid Batteries (3 x 2 V Cells per Battery) VIA #440440R (Used RepairReturn)",
        qty: 2,
        dnb: "UsedRepairReturn",
      },
      {
        partNumber: "M-460-0463-U",
        description: "BATTERY BOX INTERCONNECTION CABLE (Used)",
        qty: 1,
        dnb: "Used",
      },
    ],
  },
  {
    motherId: "184",
    carName: "CHATEAU",
    sectionName: "Water Tank Casing",
    sectionCode: "WT-C",
    sowTitle: "Removal of Water Tank Casing",
    children: [],
    directParts: [
      {
        partNumber: "M-380-2348-U",
        description: "FILLING PIPING LOWER CASING, A-END, LEFT SIDE, HEP1, 42.5X11 IN WITH DRAIN HOLE (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2349-U",
        description: "FILLING PIPING LOWER CASING, A-END, RIGHT SIDE, HEP1, 42.5X11 IN WITH DRAIN HOLE (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2350-U",
        description: "FILLING PIPING UPPER CASING, A-END, LEFT SIDE, HEP1, 42.5X11 IN (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2351-U",
        description: "FILLING PIPING UPPER CASING, A-END, RIGHT SIDE, HEP1, 42.5X11 IN (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2358-U",
        description: "FILLING PIPING CENTER CASING, LOWER SECTION, A-END, HEP1, 38 IN LG, 26 IN DIAM. (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2359-U",
        description: "WATER TANK CASING, FRONT CAP, A-END, HEP1, 26 IN DIAM. (Used)",
        qty: 1,
        dnb: "Used",
      },
    ],
  },
  {
    motherId: "185",
    carName: "CHATEAU",
    sectionName: "Water Tank",
    sectionCode: "WT-A",
    sowTitle: "Removal of Water Tank",
    children: [],
    directParts: [
      {
        partNumber: "M-380-2362-U",
        description: "POTABLE WATER TANK, 200US GALLON, B4673-3-AT-135 P.S.I. (Used)",
        qty: 3,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2386-U",
        description: "STAINLESS STEEL PIPE, #304, 1 IN NOMINAL, SCH 40 (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2388-U",
        description: "STAINLESS STEEL PIPE, #304, 2 IN NOMINAL, SCH 40 (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2405-U",
        description: "WATER COPPER PIPING ASSY FOR DRAIN OF TANK 1, HEP1, A-END (Used)",
        qty: 1,
        dnb: "Used",
      },
    ],
  },
  {
    motherId: "172",
    carName: "CHATEAU",
    sectionName: "HVAC Overhead Unit",
    sectionCode: "HV-O",
    sowTitle: "Removal of HVAC OH Equipment (Evaporator)",
    children: [],
    directParts: [
      {
        partNumber: "M-190-2609-URR",
        description: "VIA Sleeper - HVAC System - Overhead Unit - Blower Motor Assembly (Used RepairReturn)",
        qty: 1,
        dnb: "UsedRepairReturn",
      },
      {
        partNumber: "M-190-2610-URR",
        description: "VIA Sleeper - HVAC System - Overhead Unit - Evaporator-Heating Element (Used RepairReturn)",
        qty: 1,
        dnb: "UsedRepairReturn",
      },
      {
        partNumber: "M-190-2612-U",
        description: "VIA Sleeper - HVAC System - Plenum Ceiling Panel (Door) (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-190-2615-U",
        description: "VIA Sleeper - HVAC System - Return Air Door Including Grille (Used)",
        qty: 1,
        dnb: "Used",
      },
    ],
  },
  {
    motherId: "124",
    carName: "CHATEAU",
    sectionName: "Retention Tank",
    sectionCode: "RT-0",
    sowTitle: "Removal of Retention Tank",
    children: [],
    directParts: [
      {
        partNumber: "M-150-2210-U",
        description: "WASTE TANK SLEEPER ASSY HEP 1 DWG 6900145 (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-150-1745-U",
        description: "SQUARE TUBE SUPPORT, WASTE TANK, HEP #1 (Used)",
        qty: 2,
        dnb: "Used",
      },
    ],
  },

  // =========================================================================
  // MANOR - Mother IDs WITH Child IDs
  // =========================================================================
  {
    motherId: "525",
    carName: "MANOR",
    sectionName: "Bedroom A",
    sectionCode: "BR-A",
    sowTitle: "Stripping Bedroom A (MAN)",
    children: [
      {
        childId: "113",
        sowCode: "95250113",
        title: "Removal of Toilet Shroud",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-7058-U",
            description: "SHROUD FOR TOILET ASSEMBLY HEP 1 VIA #449258R (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7059-U",
            description: "PLASTIC TOILET SEAT WHITE WITH OPEN FRONT NO COVER VIA #403784 (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "114",
        sowCode: "95250114",
        title: "Removal of Toilet Modules",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-7001-U",
            description: "Toilet System EVAC HEP1 VIA #449275R module W/O Shroud (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "115",
        sowCode: "95250115",
        title: "Removal of Toilet Flush Button",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-2228-U",
            description: "Toilet Flush Button Sleeper (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "130",
        sowCode: "95250130",
        title: "Removal of Chairs & Ladders",
        subLocation: "Ladder & Seating",
        parts: [
          {
            partNumber: "M-220-0424-U",
            description: "FOLDING CHAIR MODEL CP (MANOR) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-370-2346-U",
            description: "LADDER ASSY, UPPER BERTH BEDROOM (MANOR) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "149",
        sowCode: "95250149",
        title: "Removal of Light Fixtures",
        subLocation: "Lights",
        parts: [
          {
            partNumber: "M-470-5195-U",
            description: "Light fixture Type N (Manor) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-470-1748-U",
            description: "Light fixture type S (Manor) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
    ],
  },
  {
    motherId: "535",
    carName: "MANOR",
    sectionName: "Roomette 2",
    sectionCode: "RO-2",
    sowTitle: "Stripping Roomette 2 (MAN)",
    children: [
      {
        childId: "113",
        sowCode: "95350113",
        title: "Removal of Toilet Shroud & Seat",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-7058-U",
            description: "SHROUD FOR TOILET ASSEMBLY HEP 1 VIA #449258R (Sleeper) (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-150-7059-U",
            description: "PLASTIC TOILET SEAT WHITE WITH OPEN FRONT NO COVER VIA #403784 (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "114",
        sowCode: "95350114",
        title: "Removal of Toilet Module",
        subLocation: "Toilet",
        parts: [
          {
            partNumber: "M-150-7001-U",
            description: "Toilet System EVAC HEP1 VIA #449275R module W/O Shroud (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "133",
        sowCode: "95350133",
        title: "Removal of Seat Cushions & Armrests",
        subLocation: "Storage",
        parts: [
          {
            partNumber: "M-220-0451-U",
            description: "LS Roomette, backrest cushion, Manor (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-220-0452-U",
            description: "LS Roomette, bottom cushion, Manor (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-220-0456-U",
            description: "Roomette, Armrest W/Laminate Tray, Manor (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
      {
        childId: "149",
        sowCode: "95350149",
        title: "Removal of Light Fixtures",
        subLocation: "Lights",
        parts: [
          {
            partNumber: "M-470-5195-U",
            description: "Light fixture Type N (Used)",
            qty: 1,
            dnb: "Used",
          },
          {
            partNumber: "M-470-1748-U",
            description: "Light fixture type S (Manor) (Used)",
            qty: 1,
            dnb: "Used",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // MANOR - Mother IDs WITHOUT Child IDs (Skips Step 2 directly to BOM)
  // =========================================================================
  {
    motherId: "121",
    carName: "MANOR",
    sectionName: "Sewage Piping Covers",
    sectionCode: "SP-0",
    sowTitle: "Removal of Sewage Piping Covers",
    children: [],
    directParts: [
      {
        partNumber: "M-150-2224-U",
        description: "Sewage underframe Vacuum piping assembly Chateau/Manor (Used)",
        qty: 2,
        dnb: "Used",
      },
      {
        partNumber: "M-150-2256-U",
        description: "Sewage underframe piping assembly Left side Manor (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-150-2257-U",
        description: "Sewage underframe piping assembly Right side Manor (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-150-2258-U",
        description: "Toilet Module Sewage Pipe from Bedroom B and C to Main Sewage Pipe (Manor) (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-150-2259-U",
        description: "Toilet Module Sewage Pipe from Bedroom D and E to Main Sewage Pipe (Manor) (Used)",
        qty: 1,
        dnb: "Used",
      },
    ],
  },
  {
    motherId: "184",
    carName: "MANOR",
    sectionName: "Water Tank Casing",
    sectionCode: "WT-C",
    sowTitle: "Removal of Water Tank Casing",
    children: [],
    directParts: [
      {
        partNumber: "M-380-2348-U",
        description: "FILLING PIPING LOWER CASING, A-END, LEFT SIDE, HEP1, 42.5X11 IN WITH DRAIN HOLE (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2349-U",
        description: "FILLING PIPING LOWER CASING, A-END, RIGHT SIDE, HEP1, 42.5X11 IN WITH DRAIN HOLE (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2355-U",
        description: "FILLING PIPING RIGHT SIDE CASING, 8 HOLES, A-END, LEFT SIDE, HEP1, 42.5X11 IN (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2356-U",
        description: "FILLING PIPING RIGHT SIDE CASING, 8 HOLES, A-END, RIGHT SIDE, HEP1, 42.5X11 IN (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2359-U",
        description: "WATER TANK CASING, FRONT CAP, A-END, HEP1, 26 IN DIAM. (Used)",
        qty: 1,
        dnb: "Used",
      },
    ],
  },
  {
    motherId: "185",
    carName: "MANOR",
    sectionName: "Water Tank",
    sectionCode: "WT-A",
    sowTitle: "Removal of Water Tank",
    children: [],
    directParts: [
      {
        partNumber: "M-380-2362-U",
        description: "POTABLE WATER TANK, 200US GALLON, B4673-3-AT-135 P.S.I. (Used)",
        qty: 3,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2386-U",
        description: "STAINLESS STEEL PIPE, #304, 1 IN NOMINAL, SCH 40 (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-380-2405-U",
        description: "WATER COPPER PIPING ASSY FOR DRAIN OF TANK 1, HEP1, A-END (Used)",
        qty: 1,
        dnb: "Used",
      },
    ],
  },
  {
    motherId: "206",
    carName: "MANOR",
    sectionName: "Battery Box",
    sectionCode: "BB-A",
    sowTitle: "Removal of Battery Boxes",
    children: [],
    directParts: [
      {
        partNumber: "M-430-0179-U",
        description: "HEP-1 BATTERY BOX ASSEMBLY A-END LEFT SIDE (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-430-0180-U",
        description: "HEP-1 BATTERY BOX ASSEMBLY B-END LEFT SIDE (Used)",
        qty: 1,
        dnb: "Used",
      },
      {
        partNumber: "M-160-0607-U",
        description: "Fuse compartment covers for the battery box (Used)",
        qty: 2,
        dnb: "Used",
      },
      {
        partNumber: "M-430-0256-URR",
        description: "Lead-Acid Batteries (3 x 2 V Cells per Battery) VIA #440440R (Used RepairReturn)",
        qty: 2,
        dnb: "UsedRepairReturn",
      },
    ],
  },
];

export function getMotherSectionsForCar(carName: CarName | ""): MotherIdSection[] {
  if (!carName) return [];
  return MOTHER_ID_SECTIONS.filter((s) => s.carName === carName);
}

export function findMotherSection(
  carName: CarName | "",
  motherId: string
): MotherIdSection | undefined {
  if (!carName || !motherId) return undefined;
  return MOTHER_ID_SECTIONS.find(
    (s) => s.carName === carName && s.motherId === motherId
  );
}

export function findMotherIdForOrigin(
  carName: CarName | "",
  mainLocation: MainLocation | ""
): string | undefined {
  if (!carName || !mainLocation) return undefined;
  return MOTHER_ID_SECTIONS.find(
    (s) => s.carName === carName && s.sectionName === mainLocation
  )?.motherId;
}

export function countPhysicalUnits(parts: BomPartLine[]): number {
  return parts.reduce((sum, p) => sum + Math.max(1, p.qty), 0);
}

export function buildConsolidatedBomUnits(
  section: MotherIdSection,
  selectedChildIds: string[]
): ConsolidatedBomUnit[] {
  const units: ConsolidatedBomUnit[] = [];

  if (section.children.length === 0) {
    const lines = section.directParts ?? [];
    lines.forEach((line, lineIdx) => {
      const count = Math.max(1, line.qty);
      for (let i = 1; i <= count; i += 1) {
        units.push({
          unitKey: `m-${section.motherId}-${lineIdx}-${i}`,
          partNumber: line.partNumber,
          description: line.description,
          dnb: line.dnb,
          motherId: section.motherId,
          subLocation: "",
          unitIndex: i,
          unitTotal: count,
        });
      }
    });
    return units;
  }

  const chosen = section.children.filter((c) =>
    selectedChildIds.includes(c.childId)
  );
  for (const child of chosen) {
    child.parts.forEach((line, lineIdx) => {
      const count = Math.max(1, line.qty);
      for (let i = 1; i <= count; i += 1) {
        units.push({
          unitKey: `c-${section.motherId}-${child.childId}-${lineIdx}-${i}`,
          partNumber: line.partNumber,
          description: line.description,
          dnb: line.dnb,
          motherId: section.motherId,
          childId: child.childId,
          childTitle: child.title,
          subLocation: child.subLocation,
          unitIndex: i,
          unitTotal: count,
        });
      }
    });
  }

  return units;
}
