import axios from "axios";
import { useEffect, useState } from "react";
import "./stockfilter.scss";
import StockGrid from "./StockGrid";
import StockBucket from "./StockBucket";

import {  IconButton, Paper, Tab, Tabs } from "@mui/material";
import FilterListAltIcon from "@mui/icons-material/FilterListAlt";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";

const StockFilter = () => {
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

  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX25hbWUiOiJBRE1JTiIsInVzZXJfc2VxIjoiMSIsImNvbXBfc2VxIjoiMSIsInJvbGUiOiJBRE1JTiIsImVtcF9zZXEiOiI3MTg3IiwiZW1wX25hbWUiOiJBTkFORCBNQU5PSkJIQUkgQUNIQVJZQSIsImVtcF9zaG9ydF9uYW1lIjoiQU1BMDAiLCJkZXB0X3NlcSI6IjcxNzAiLCJkZXB0X25hbWUiOiJBQ0NPVU5UUyIsImRlc2lnbmF0aW9uIjoiSFIiLCJmcm9tX2RhdGUiOiIwMDAxLTAxLTAxIiwidG9fZGF0ZSI6IjAwMDEtMDEtMDEiLCJ3b3JrX3JvbGUiOiIiLCJhbGxvd19jb25maXJtIjoiRmFsc2UiLCJleHAiOjE3Njc4NDgyMDIsImlzcyI6IkRYTE9uZSIsImF1ZCI6IkRYTE9uZVVzZXJzIn0.o1XrGLRbn9dsj668piWPTwaTlOsU-0BmPOYGR6tEPpM";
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
      if (["shape", "color", "clarity", "cut", "sym", "fls"].includes(key)) {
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

    const handleRemoveFilter = () => {
      setFilterValues({});
    };

    return (
      <div className="filter-panel-root">
        <div className="filter-columns filter-columns-main">
          {/* Render columns before Cut */}
          {beforeCut.map((col) => (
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

          {/* Cut/Pol/Sym/Fls/Lab block: full width */}
          <div className="filter-cutpolsymflslab-block">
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
              <IconButton onClick={handleRemoveFilter}>
                <FilterListAltIcon />
              </IconButton>
              <IconButton onClick={handleRefresh}>
                <AutorenewOutlinedIcon />
              </IconButton>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleChildChange = (array: any) => {
    setPageState((prev) => ({
      ...prev,
      values: {
        ...prev.values,
        stock_bucket: array,
      },
    }));
    setSelectedValues(array);
  };

  const handleRefresh = () => {
    window.location.reload();
  }


  console.log(pageState, "all data pageState");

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
                <Tab
                  label="Stock Grid"
                  id="tab1"
                  sx={{
                    minHeight: 32,
                    height: 32,
                    padding: "4px 12px",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                />
                <Tab
                  label="Stock Bucket"
                  id="tab2"
                  sx={{
                    minHeight: 32,
                    height: 32,
                    padding: "4px 12px",
                    fontSize: "12px",
                    fontWeight: 600,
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
                />
              </div>

              <div style={{ display: selectedTab === 1 ? "block" : "none" }}>
                <StockBucket selectedValues={selectedValues} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StockFilter;
