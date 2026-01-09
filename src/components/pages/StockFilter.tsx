import axios from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import "./stockfilter.scss";
import StockGrid from "./StockGrid";
import StockBucket from "./StockBucket";

import { IconButton, Paper, Tab, Tabs, Tooltip } from "@mui/material";
import FilterListAltIcon from "@mui/icons-material/FilterListAlt";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import { CommonCalcu } from "../common/calculate/CommonCalcu";

const StockFilter = () => {
  const pastedValueMapRef = useRef<Map<string, number>>(new Map());
  const [pageState, setPageState] = useState({
    isValid: false,
    values: {},
    touched: {},
    errors: {},
  });
  const [shapeData, setShapeData] = useState<any>([]);
  const [colorData, setColorData] = useState<any>([]);
  const [purityData, setPurityData] = useState<any>([]);
  const [cutData, setCutData] = useState<any>([]);
  const [polishData, setPolishData] = useState<any>([]);
  const [symmData, setSymmData] = useState<any>([]);
  const [flsData, setFlsData] = useState<any>([]);
  const [labData, setLabData] = useState<any>([]);
  const [selectedTab, setSelectedTab] = useState<number>(0);
  // const [stockGridOptions, setStockGridOptions] = useState<any>([]);
  // const [filterBucketOptions, setFilterBucketOptions] = useState<any>([]);
  const [filterValues, setFilterValues] = useState<Record<string, string[]>>(
    {}
  );
  const [selectedValues, setSelectedValues] = useState<any>([]);
  const [pasteByDiscount, setPasteByDiscount] = useState<any>(false);

  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX25hbWUiOiJWSVBVTEIiLCJ1c2VyX3NlcSI6IjEwNTgyIiwiY29tcF9zZXEiOiIxIiwicm9sZSI6Ik9QRVJBVE9SIiwiZW1wX3NlcSI6Ijc2NjEiLCJlbXBfbmFtZSI6IlZJUFVMQkhBSSBCIEJBVkxBV0FMQSIsImVtcF9zaG9ydF9uYW1lIjoiVkJCMDAiLCJkZXB0X3NlcSI6IjMyNiIsImRlcHRfbmFtZSI6IlBMQU5OSU5HIERFUFQiLCJkZXNpZ25hdGlvbiI6IkNPTVBVVEVSIE9QRVJBVE9SIiwiZnJvbV9kYXRlIjoiMDAwMS0wMS0wMSIsInRvX2RhdGUiOiIwMDAxLTAxLTAxIiwid29ya19yb2xlIjoiIiwiYWxsb3dfY29uZmlybSI6IkZhbHNlIiwiZXhwIjoxNzY4MDI2NzA2LCJpc3MiOiJEWExPbmUiLCJhdWQiOiJEWExPbmVVc2VycyJ9.y05LJdvGk89SOXRaDvGolsM4YjJ0Sf24U2Ayk8wEWk0";
  const API_BASE = "http://service.dxl.one/api/v1";

  const fetchData = async (url: string) => {
    return axios.get(`${API_BASE}${url}`, {
      params: {
        page: 1,
        limit: 10000,
        pagination: false,
        fixq: "is_active=1",
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  };

  useEffect(() => {
    const loadMasters = async () => {
      try {
        const [shapes, colors, purities, cuts, polish, symms, flss, labs] =
          await Promise.all([
            fetchData("/shapes"),
            fetchData("/colors"),
            fetchData("/purities"),
            fetchData("/cuts"),
            fetchData("/polishs"),
            fetchData("/symms"),
            fetchData("/flss"),
            fetchData("/labs"),
          ]);
        setShapeData(shapes.data?.results);
        setColorData(colors.data?.results);
        setPurityData(purities.data?.results);
        setCutData(cuts.data?.results);
        setPolishData(polish.data?.results);
        setSymmData(symms.data?.results);
        setFlsData(flss.data?.results);
        setLabData(labs.data?.results);
      } catch (error) {
        console.error("Master API Error", error);
      }
    };

    loadMasters();
  }, []);

  const handleTabChange = (event: React.ChangeEvent<{}>, newValue: number) => {
    console.log(event);

    setSelectedTab(newValue);
  };

  const FilterPanel = ({
    filterValues,
    setFilterValues,
  }: {
    filterValues: Record<string, string[]>;
    setFilterValues: React.Dispatch<
      React.SetStateAction<Record<string, string[]>>
    >;
  }) => {
    // Helper function to get display text for an item
    const getItemDisplay = (item: any, key: string): string => {
      // For static string arrays (size, loc, stages)
      console.log(key);

      if (typeof item === "string") {
        return item;
      }
      // For API objects that have name property
      if (item && typeof item === "object" && "name" in item) {
        return item.name;
      }
      // Fallback - convert to string
      return String(item);
    };

    // Helper function to get value for an item (used in filter selection)
    const getItemValue = (item: any, key: string): string => {
      // For static string arrays (size, loc, stages)
      if (typeof item === "string") {
        return item;
      }
      // For API objects that use seq_no for some keys
      if (
        ["shape", "color", "purity", "cut", "sym", "fls", "polish"].includes(
          key
        )
      ) {
        return item.seq_no ? String(item.seq_no) : String(item);
      }
      // For other API objects use name
      if (item && typeof item === "object" && "name" in item) {
        return item.name;
      }
      // Fallback
      return String(item);
    };

    // Helper function to get unique key for an item
    const getItemKey = (item: any, key: string, index: number): string => {
      // For static string arrays, use the string itself as part of key
      if (typeof item === "string") {
        return `${key}-${item}`;
      }

      // For objects, try to use seq_no, name, or index
      if (item && typeof item === "object") {
        if (item.seq_no) {
          return `${key}-${item.seq_no}`;
        }
        if (item.name) {
          return `${key}-${item.name}`;
        }
        if (item.id) {
          return `${key}-${item.id}`;
        }
      }

      // Fallback: use index
      return `${key}-${index}`;
    };

    //Helper function to toggle select all for a column
    const toggleSelectAll = (key: string, items: any[]) => {
      setFilterValues((prev) => {
        const allValues = items.map((item) => getItemValue(item, key));
        const selected = prev[key] || [];

        const isAllSelected =
          allValues.length > 0 && allValues.every((v) => selected.includes(v));

        return {
          ...prev,
          [key]: isAllSelected ? [] : allValues,
        };
      });
    };

    // Helper function to check if all items in a column are selected
    const isAllChecked = (key: string, items: any[]) => {
      const selected = filterValues[key] || [];
      if (!items.length) return false;

      const allValues = items.map((i) => getItemValue(i, key));
      return allValues.every((v) => selected.includes(v));
    };

    const columns: Array<{ key: string; title: string; items: any[] }> = [
      {
        key: "shape",
        title: "Shape",
        items: shapeData || [],
      },
      {
        key: "color",
        title: "Color",
        items: colorData || [],
      },
      {
        key: "purity",
        title: "Clarity",
        items: purityData || [],
      },
      {
        key: "size",
        title: "Size",
        items: [
          "0.18",
          "0.30",
          "0.40",
          "0.50",
          "0.60",
          "0.70",
          "0.80",
          "0.90",
          "1.00",
        ],
      },
      {
        key: "cut",
        title: "Cut",
        items: cutData || [],
      },
      {
        key: "polish",
        title: "Pol",
        items: polishData || [],
      },
      {
        key: "sym",
        title: "Sym",
        items: symmData || [],
      },
      {
        key: "fls",
        title: "Fls",
        items: flsData || [],
      },
      {
        key: "lab",
        title: "Lab",
        items: labData || [],
      },
      {
        key: "loc",
        title: "Loc.",
        items: ["BK", "HK", "IN", "SG"],
      },
      {
        key: "stages",
        title: "Stages",
        items: ["A", "H", "HK2", "L", "M", "R", "S", "T", "WP", "X"],
      },
    ];

    const toggle = (key: string, item: any) => {
      setFilterValues((prev) => {
        const prevArr = prev[key] || [];
        const value = getItemValue(item, key);
        const exists = prevArr.includes(value);

        return {
          ...prev,
          [key]: exists
            ? prevArr.filter((v) => v !== value)
            : [...prevArr, value],
        };
      });
    };

    // Find the index range for Cut, Pol, Sym, Fls, Lab
    const cutIdx = columns.findIndex((c) => c.key === "cut");
    const labIdx = columns.findIndex((c) => c.key === "lab");

    // All columns before Cut
    const beforeCut = columns.slice(0, cutIdx);
    // Cut, Pol, Sym, Fls, Lab
    const cutPolSymFlsLab = columns.slice(cutIdx, labIdx + 1);
    // All columns after Lab
    const afterLab = columns.slice(labIdx + 1);

    return (
      <div className="filter-panel-root">
        <div className="filter-columns filter-columns-main">
          {/* Render columns before Cut */}
          {beforeCut.map((col) => (
            <div className="filter-column" key={col.key}>
              <div className="filter-header">{col.title}</div>
              {/* SELECT ALL – HEADER KE NICHE */}
              {["shape", "color", "purity"].includes(col.key) && (
                <div className="select-all-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={isAllChecked(col.key, col.items)}
                      onChange={() => toggleSelectAll(col.key, col.items)}
                    />
                    <span>All</span>
                  </label>
                </div>
              )}

              {/* FILTER BUTTONS */}
              <div className="filter-items">
                {col.items.map((item: any, index: number) => {
                  const value = getItemValue(item, col.key);
                  const displayText = getItemDisplay(item, col.key);
                  const isSel = filterValues[col.key]?.includes(value);
                  const uniqueKey = getItemKey(item, col.key, index);

                  return (
                    <button
                      type="button"
                      key={uniqueKey}
                      className={`filter-btn ${isSel ? "selected" : ""}`}
                      onClick={() => toggle(col.key, item)}
                    >
                      {displayText}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Cut/Pol/Sym/Fls/Lab block: full width */}
          <div>
            <div className="filter-cutpolsymflslab-block align-class">
              <div className="filter-cutpolsymflslab-row">
                {cutPolSymFlsLab.map((col) => (
                  <div className="filter-column" key={col.key}>
                    <div className="filter-header">{col.title}</div>
                    <div className="filter-items">
                      {col.items.map((item: any, index: number) => {
                        const value = getItemValue(item, col.key);
                        const displayText = getItemDisplay(item, col.key);
                        const isSel = filterValues[col.key]?.includes(value);
                        const uniqueKey = getItemKey(item, col.key, index);

                        return (
                          <button
                            type="button"
                            key={uniqueKey}
                            className={`filter-btn ${isSel ? "selected" : ""}`}
                            onClick={() => toggle(col.key, item)}
                          >
                            {displayText}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {/* Horizontal split below cut/pol/sym/fls/lab */}
              <div className="filter-cutpolsymflslab-split">
                <div className="filter-cutpolsymflslab-split-half pills-half">
                  <div className="extras-pills-actions-stack">
                    <div className="extras-pills-box">
                      <button type="button" className="pill">
                        3EX
                      </button>
                      <button type="button" className="pill">
                        3EX+NON
                      </button>
                      <button type="button" className="pill">
                        VG+
                      </button>
                    </div>
                    <div className="extras-actions-box below-pills">
                      <button type="button" className="small-action">
                        Sale
                      </button>
                      <button type="button" className="small-action">
                        Proforma
                      </button>
                      <button type="button" className="small-action">
                        Memo
                      </button>
                      <button type="button" className="small-action">
                        Hold
                      </button>
                      <button type="button" className="small-action">
                        Make
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Render columns after Lab */}
          {afterLab.map((col) => (
            <div className="filter-column" key={col.key}>
              <div className="filter-header">{col.title}</div>
              <div className="filter-items">
                {col.items.map((item: any, index: number) => {
                  const value = getItemValue(item, col.key);
                  const displayText = getItemDisplay(item, col.key);
                  const isSel = filterValues[col.key]?.includes(value);
                  const uniqueKey = getItemKey(item, col.key, index);

                  return (
                    <button
                      type="button"
                      key={uniqueKey}
                      className={`filter-btn ${isSel ? "selected" : ""}`}
                      onClick={() => toggle(col.key, item)}
                    >
                      {displayText}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div>
            <div>
              <Tooltip title="Clear Filters" arrow>
                <IconButton onClick={handleRemoveFilter}>
                  <FilterListAltIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Refresh Page" arrow>
                <IconButton onClick={handleRefresh}>
                  <AutorenewOutlinedIcon />
                </IconButton>
              </Tooltip>

              <input
                type="checkbox"
                checked={pasteByDiscount}
                onChange={(e) => setPasteByDiscount(e.target.checked)}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  // OLD child to parent data transfer function
  // const handleChildChange = (array: any) => {
  //   setPageState((prev) => ({
  //     ...prev,
  //     values: {
  //       ...prev.values,
  //       stock_bucket: array,
  //     },
  //   }));
  //   setSelectedValues(array);
  // };

  // NEW child to parent data transfer function
  // const handleChildChange = (input: any) => {
  //   // CASE 1: paste map aaya
  //   if (input?.type === "PASTE_MAP") {
  //     pastedValueMapRef.current = input.valueMap;
  //     return;
  //   }

  //   // CASE 2: rows update
  //   setSelectedValues((prev:any) => {
  //     const rows = typeof input === "function" ? input(prev) : input;

  //     if (!Array.isArray(rows)) return prev;

  //     const calculated = rows.map((row) => {
  //       const pastedVal = pastedValueMapRef.current.get(row.vpacket_no);

  //       if (pastedVal == null) return row;

  //       const rate = Number(row.rate || 0);
  //       const wgt = Number(row.wgt || 0);

  //       return pasteByDiscount
  //         ? {
  //             ...row,
  //             ...calcFromNetRate(rate, wgt, pastedVal), // checked
  //           }
  //         : {
  //             ...row,
  //             ...calcFromDiscount(rate, wgt, pastedVal), // unchecked
  //           };
  //     });

  //     setPageState((prevState) => ({
  //       ...prevState,
  //       values: {
  //         ...prevState.values,
  //         stock_bucket: calculated,
  //       },
  //     }));

  //     return calculated;
  //   });
  // };

  const handleChildChange = (input: any) => {
  // CASE 1: paste map aaya
  if (input?.type === "PASTE_MAP") {
    pastedValueMapRef.current = input.valueMap;
    return;
  }

  // CASE 2: rows update
  setSelectedValues((prev: any) => {
    const rows = typeof input === "function" ? input(prev) : input;
    if (!Array.isArray(rows)) return prev;

    const calculated = rows.map((row) => {
      const pastedVal = pastedValueMapRef.current.get(row.vpacket_no);
      if (pastedVal == null) return row;

      const rate = Number(row.rate || 0);
      const wgt = Number(row.wgt || 0);

      return {
        ...row,
        ...CommonCalcu(
          rate,
          wgt,
          pastedVal,
          pasteByDiscount ? "NET_RATE" : "DISCOUNT"
        ),
      };
    });

    setPageState((prevState) => ({
      ...prevState,
      values: {
        ...prevState.values,
        stock_bucket: calculated,
      },
    }));

    return calculated;
  });
};

  

  //handle refresh
  const handleRefresh = () => {
    window.location.reload();
  };

  //handle remove filter
  const handleRemoveFilter = () => {
    setFilterValues({});
  };

  // Calculate total weight whenever selectedValues changes
  const bucketTotals = useMemo(() => {
    return selectedValues.reduce(
      (acc: any, row: any) => {
        acc.total += 1;
        acc.carat += Number(row.wgt || 0);
        acc.discount += Number(row.disc_per || 0);
        acc.netRate += Number(row.net_rate || 0);
        acc.netValue += Number(row.net_value || 0);
        return acc;
      },
      {
        total: 0,
        carat: 0,
        discount: 0,
        netRate: 0,
        netValue: 0,
      }
    );
  }, [selectedValues]);

  const formattedBucketTotals = useMemo(() => {
    return {
      total: bucketTotals.total,
      carat: bucketTotals.carat.toFixed(2),
      discount: bucketTotals.discount.toFixed(2),
      netRate: bucketTotals.netRate.toFixed(2),
      netValue: bucketTotals.netValue.toFixed(2),
    };
  }, [bucketTotals]);


  const handleRowRecalc = (updatedRow: any) => {
  setSelectedValues((prev: any[]) => {
    const next = prev.map((row) =>
      row.vpacket_no === updatedRow.vpacket_no ? updatedRow : row
    );

    setPageState((prevState) => ({
      ...prevState,
      values: {
        ...prevState.values,
        stock_bucket: next,
      },
    }));

    return next;
  });
};


  console.log(filterValues, "filter values");

  return (
    <>
      <div id="scroll-container">
        <div id="party-container" tabIndex={-1}>
          <div className="marginTop">
            <div className="stock-filter-panel">
              <FilterPanel
                filterValues={filterValues}
                setFilterValues={setFilterValues}
              />
            </div>
            <Paper
              sx={{
                p: 0,
                m: 0,
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <Tabs
                value={selectedTab}
                onChange={handleTabChange}
                variant="fullWidth"
                sx={{
                  minHeight: 32,
                  height: 32,
                  "& .MuiTabs-flexContainer": {
                    height: 32,
                  },
                  "& .MuiTabs-indicator": {
                    height: 2,
                  },
                }}
              >
                {/* ===== TAB 1 : STOCK GRID ===== */}
                <Tab
                  id="tab1"
                  label={
                    <div className="tab-label-inline">
                      <span className="tab-title">Stock Grid</span>
                      {/* <div className="tab-summary-buttons">
           <span className="summary-chip">
              Total: {formattedBucketTotals.total}
            </span>
            <span className="summary-chip">
              Carat: {formattedBucketTotals.carat}
            </span>
            <span className="summary-chip">
              Disc: {formattedBucketTotals.discount}
            </span>
            <span className="summary-chip highlight">
              Net: {formattedBucketTotals.netValue}
            </span>
          </div> */}
                    </div>
                  }
                  sx={{
                    flex: 1,
                    minHeight: 32,
                    height: 32,
                    padding: "4px 8px",
                  }}
                />

                {/* ===== TAB 2 : BUCKET GRID ===== */}
                <Tab
                  id="tab2"
                  label={
                    <div className="tab-label-inline">
                      <span className="tab-title">Bucket Grid</span>
                      <div className="tab-summary-buttons">
                        <span className="summary-chip">
                          Total: {formattedBucketTotals.total}
                        </span>
                        <span className="summary-chip">
                          Carat: {formattedBucketTotals.carat}
                        </span>
                        <span className="summary-chip">
                          Disc: {formattedBucketTotals.discount}
                        </span>
                        <span className="summary-chip highlight">
                          Net Rate: {formattedBucketTotals.netRate}
                        </span>
                        <span className="summary-chip highlight">
                          Net Value: {formattedBucketTotals.netValue}
                        </span>
                      </div>
                    </div>
                  }
                  sx={{
                    flex: 1,
                    minHeight: 32,
                    height: 32,
                    padding: "4px 8px",
                  }}
                />
              </Tabs>
            </Paper>

            <div style={{ height: "360px" }}>
              <div style={{ display: selectedTab === 0 ? "block" : "none" }}>
                <StockGrid
                  filters={filterValues}
                  passProps={handleChildChange}
                  selectedValues={selectedValues}
                  pasteByDiscount={pasteByDiscount}
                />
              </div>

              <div style={{ display: selectedTab === 1 ? "block" : "none" }}>
                <StockBucket selectedValues={selectedValues}  onRowRecalc={handleRowRecalc} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StockFilter;
