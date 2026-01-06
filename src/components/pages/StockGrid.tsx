import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import axios from "axios";

import type {
  ColDef,
  GridReadyEvent,
  SuppressKeyboardEventParams,
  RowSelectionOptions,
} from "ag-grid-community";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

import PasteBoundary from "../PasteListener";

const PAGE_SIZE = 20;

const rowSelection: RowSelectionOptions = {
  mode: "multiRow",
  headerCheckbox: true,
};

// Custom hook for managing pasted values
const usePastedValues = () => {
  const pastedValuesRef = useRef<string | null>(null);
  const [pastedValuesTrigger, setPastedValuesTrigger] = useState(0);
  
  const setPastedValues = (value: string | null) => {
    pastedValuesRef.current = value;
    setPastedValuesTrigger((prev) => prev + 1);
  };
  
  const getPastedValues = () => pastedValuesRef.current;
  
  return { getPastedValues, setPastedValues, pastedValuesTrigger };
};

const StockGrid = ({ filters, passProps }: any) => {
  //PASTED FLAG STATE
  const isPasteFilterRef = useRef(false);

  const [gridData, setGridData] = useState<{ [key: number]: any[] }>({});
  const [gridApi, setGridApi] = useState<any>(null);
  const { getPastedValues, setPastedValues, pastedValuesTrigger } =
    usePastedValues();
  const [gridKey, setGridKey] = useState(0);

  //AUTH TOKEN
  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX25hbWUiOiJBRE1JTiIsInVzZXJfc2VxIjoiMSIsImNvbXBfc2VxIjoiMSIsInJvbGUiOiJBRE1JTiIsImVtcF9zZXEiOiI3MTg3IiwiZW1wX25hbWUiOiJBTkFORCBNQU5PSkJIQUkgQUNIQVJZQSIsImVtcF9zaG9ydF9uYW1lIjoiQU1BMDAiLCJkZXB0X3NlcSI6IjcxNzAiLCJkZXB0X25hbWUiOiJBQ0NPVU5UUyIsImRlc2lnbmF0aW9uIjoiSFIiLCJmcm9tX2RhdGUiOiIwMDAxLTAxLTAxIiwidG9fZGF0ZSI6IjAwMDEtMDEtMDEiLCJ3b3JrX3JvbGUiOiIiLCJhbGxvd19jb25maXJtIjoiRmFsc2UiLCJleHAiOjE3Njc2OTU0NTAsImlzcyI6IkRYTE9uZSIsImF1ZCI6IkRYTE9uZVVzZXJzIn0.tGgoIbB-Dcy0ziGtuvJxSY5E9N1m41hnm0uVEdQQNN8";

  // Function to format filters for API
  const formatFiltersForAPI = useCallback((filters: any) => {
    const conditions: string[] = [];

    Object.keys(filters).forEach((key) => {
      const values = filters[key];

      if (Array.isArray(values) && values.length > 0) {
        const formattedValues = values
          .filter((v) => v !== null && v !== undefined && v !== "")
          .map((value) => {
            // number or numeric string
            if (!isNaN(Number(value)) && value.toString().trim() !== "") {
              return Number(value);
            }
            // string → wrap in single quotes
            return `'${value}'`;
          });

        if (formattedValues.length === 0) return;

        // check if all values are numeric
        const areAllNumeric = formattedValues.every(
          (v) => typeof v === "number"
        );

        const fieldName = areAllNumeric ? `${key}_seq` : key;

        conditions.push(`${fieldName} in (${formattedValues.join(",")})`);
      }
    });

    return conditions.join(" and ");
  }, []);

  // 1. Column Definitions
  const columnDefs = useMemo<ColDef[]>(
    () => [
      { headerName: "Shape", width: 80, field: "shape.name" },
      { headerName: "Packet No", width: 90, field: "vpacket_no" },
      { headerName: "Color", width: 60, field: "color.name" },
      { headerName: "Polish", width: 60, field: "polish.name" },
      { headerName: "Lab", width: 60, field: "lab" },
    ],
    []
  );

  // 2. Default Column Settings
  const defaultColDef = useMemo<ColDef>(
    () => ({
      editable: true,
      suppressKeyboardEvent: (params: SuppressKeyboardEventParams) => {
        return params.event.key === "Enter";
      },
    }),
    []
  );

  // Fetch data with filters - useCallback with proper dependencies
  const fetchDataWithFilters = useCallback(
    async (pageNo: number, params: any) => {
      try {
        const pastedValues = getPastedValues();
        const formattedFilters = formatFiltersForAPI(filters);

        const apiParams: any = {
          page: pageNo,
          limit: PAGE_SIZE,
          pagination: true,
        };

        let finalFixQ = "";

        // Priority 1: Pasted values
        if (pastedValues) {
          finalFixQ = pastedValues;
        }
        // Priority 2: Regular filters (only if no pasted values)
        else if (formattedFilters) {
          finalFixQ = formattedFilters;
        }

        // If we have any filter condition, add it to API params
        if (finalFixQ) {
          apiParams.fixq = finalFixQ;
        }

        console.log("API Params:", apiParams);
        console.log("Final fixq:", finalFixQ);

        const res = await axios.get(
          "http://service.dxl.one/api/v1/dxlstockps",
          {
            params: apiParams,
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const rows = res.data?.results || [];
        
        let lastRow = -1;
        if (rows.length < PAGE_SIZE) {
          lastRow = (pageNo - 1) * PAGE_SIZE + rows.length;
        }

        if (isPasteFilterRef.current && rows.length && gridApi) {
          setTimeout(() => {
            gridApi.forEachNode((node: any) => {
              if (node.data) {
                node.setSelected(true);
              }
            });
          }, 0);
        }

        // Update grid data
        setGridData((prev) => ({ ...prev, [pageNo]: rows }));

        if (params) {
          params.successCallback(rows, lastRow);
        }

        return rows;
      } catch (err) {
        console.error("Error fetching data:", err);
        if (params) {
          params.successCallback([], 0);
        }
        return [];
      }
    },
    [filters, getPastedValues, formatFiltersForAPI]
  );

  // Handle filter changes AND pasted values changes - FIXED to prevent infinite loop
  useEffect(() => {
    if (gridApi) {
      // Clear cache
      setGridData({});

      // Force grid to refresh with new data source
      const newDataSource = {
        getRows: async (rowParams: any) => {
          const pageNo = Math.floor(rowParams.startRow / PAGE_SIZE) + 1;
          await fetchDataWithFilters(pageNo, rowParams);
        },
      };

      // Set datasource and refresh
      gridApi.setGridOption("datasource", newDataSource);

      // Use setTimeout to avoid immediate re-render
      setTimeout(() => {
        gridApi.refreshInfiniteCache();
      }, 0);
    }
  }, [gridApi, pastedValuesTrigger]);

  // Separate useEffect for filters only
  useEffect(() => {
    if (gridApi && Object.keys(filters || {}).length > 0) {
      // Clear cache
      setGridData({});

      const newDataSource = {
        getRows: async (rowParams: any) => {
          const pageNo = Math.floor(rowParams.startRow / PAGE_SIZE) + 1;
          await fetchDataWithFilters(pageNo, rowParams);
        },
      };

      gridApi.setGridOption("datasource", newDataSource);

      setTimeout(() => {
        gridApi.refreshInfiniteCache();
      }, 0);
    }
  }, [gridApi, JSON.stringify(filters)]);

  // INFINITE SCROLL - FIXED
  const onGridReady = useCallback(
    (params: GridReadyEvent) => {
      setGridApi(params.api);

      const dataSource = {
        getRows: async (rowParams: any) => {
          const pageNo = Math.floor(rowParams.startRow / PAGE_SIZE) + 1;

          // Check cache first (but only if no filters and no pasted values)
          const hasNoFilters = Object.keys(filters || {}).length === 0;
          const hasNoPastedValues = !getPastedValues();

          if (gridData[pageNo] && hasNoFilters && hasNoPastedValues) {
            rowParams.successCallback(gridData[pageNo], -1);
            return;
          }

          // Fetch data with filters
          await fetchDataWithFilters(pageNo, rowParams);
        },
      };

      params.api.setGridOption("datasource", dataSource);
    },
    [gridData, getPastedValues, fetchDataWithFilters]
  );

  // Handle row selection changes
  const onSelectionChanged = useCallback(() => {
    if (gridApi) {
      const selectedRows = gridApi.getSelectedRows();
      passProps(selectedRows);
    }
  }, [gridApi, passProps]);

  // Parse pasted text into packet numbers
  const parsePacketNumbers = (text: string): string[] => {
    return (
      text
        .split(/\r?\n|\t/)
        .map((v) => v.trim())
        .filter(Boolean)
        // SQL safety
        .map((v) => v.replace(/'/g, "''"))
    );
  };

  // Build SQL condition for packet numbers
  const buildPacketFixQ = (packetNos: string[]) => {
    if (!packetNos.length) return "";

    const quotedValues = packetNos.map((v) => `'${v}'`);
    return `vpacket_no in (${quotedValues.join(",")})`;
  };

  //HANDLE PASTE EVENT
  const handlePaste = (text: string) => {
    if (!text.trim()) return;

    const packetNos = parsePacketNumbers(text);

    if (!packetNos.length) {
      console.warn("No valid packet_no found in pasted text");
      return;
    }

    const fixq = buildPacketFixQ(packetNos);
    isPasteFilterRef.current = true;
    setPastedValues(fixq);
    // alert(`Filter applied for ${packetNos.length} packet numbers`);
  };

  // CLEAR PASTED VALUES AND REFRESH GRID
  const clearPastedValues = useCallback(() => {
    setPastedValues(null);
    isPasteFilterRef.current = false;
    setGridKey((prev) => prev + 1);
  }, [setPastedValues]);

  return (
    <div style={{ position: "relative" }}>
      <PasteBoundary onPaste={handlePaste}>
        <div
          className="ag-theme-alpine"
          style={{ height: "360px", width: "100%" }}
        >
          <AgGridReact
            key={gridKey}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            rowModelType="infinite"
            cacheBlockSize={PAGE_SIZE}
            onGridReady={onGridReady}
            rowSelection={rowSelection}
            onSelectionChanged={onSelectionChanged}
            headerHeight={22}
            rowHeight={20}
            // theme="legacy"
          />
        </div>
      </PasteBoundary>
      {getPastedValues() && (
        <button
          onClick={clearPastedValues}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            zIndex: 1000,
            background: "#ff4444",
            color: "white",
            border: "none",
            padding: "5px 10px",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Clear Paste Filter
        </button>
      )}
    </div>
  );
};

export default StockGrid;
