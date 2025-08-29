import React from "react";
import MyDateRangePicker from "../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import MyFilterBoard from "../../MyFilterBoard";
import { useState, useMemo, useEffect, useRef } from "react";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { MultiSelect } from "primereact/multiselect";
import { useNavigate, Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ColumnGroup } from "primereact/columngroup";
import { Row } from "primereact/row";
import { Card } from "primereact/card";
import InsetSpinner from "../../InsetSpinner";
import {
  FaCalendarAlt,
  FaFilter,
  FaChartLine,
  FaDollarSign,
  FaUsers,
  FaEye,
  FaArrowUp,
  FaArrowDown,
} from "react-icons/fa";
import { IoRefresh, IoStatsChart, IoTrendingUp } from "react-icons/io5";
import { HiOutlineRefresh } from "react-icons/hi";

const groupByOptions = [
  { label: "Project", value: "app_full_name" },
  { label: "Channel", value: "channel_id" },
  { label: "Campaign", value: "campaign_network" },
];
const defaultGroupBy = "app_full_name";

// Default: 7 ngày gần nhất, không tính hôm nay
function getDefaultDateRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1); // hôm qua
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
  return { start, end };
}

const OverviewFilterPanel = React.memo(function OverviewFilterPanel({
  fetchingChartData,
  onClose,
  filtersLoaded,
  localKey,
  appliedAdvancedFilterCount,
  projectList,
  filters,
  fetchingFilters,

  // ===== NEW: callback báo trạng thái mở/đóng FilterBoard cho Overview.jsx =====
  onFilterBoardOpenChange,
}) {
  const savedFilterValues = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(localKey.filterValue));
    } catch {
      return {};
    }
  }, [localKey.filterValue, filtersLoaded]);

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [groupBy, setGroupBy] = useState(defaultGroupBy);
  const [sortedProjectList, setSortedProjectList] = useState([]);
  const [openFilterBoard, setOpenFilterBoard] = useState(false);

  // báo ra ngoài mỗi khi trạng thái open thay đổi
  useEffect(() => {
    onFilterBoardOpenChange?.(openFilterBoard);
  }, [openFilterBoard, onFilterBoardOpenChange]);

  // Ref for the table container to detect clicks outside
  const tableRef = useRef(null);
  // Guard: ensure default select-all runs only once
  const initialSelectionAppliedRef = useRef(false);

  // Sort project list to move selected items to top
  const sortProjectsBySelection = (projects, selected) => {
    if (!projects || !Array.isArray(projects)) return [];

    const selectedIds = selected.map((item) => item.app_bundle_id);
    const selectedProjects = projects.filter((project) =>
      selectedIds.includes(project.app_bundle_id)
    );
    const unselectedProjects = projects.filter(
      (project) => !selectedIds.includes(project.app_bundle_id)
    );

    return [...selectedProjects, ...unselectedProjects];
  };

  // Initialize and keep sorted list in sync: selected projects go to top
  useEffect(() => {
    const list = Array.isArray(projectList) ? projectList : [];
    setSortedProjectList(sortProjectsBySelection(list, selectedProjects));
  }, [projectList, selectedProjects]);

  // Handle click outside table to trigger sorting
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Don't handle clicks when MyFilterBoard modal is open
      if (openFilterBoard) return;

      if (tableRef.current && !tableRef.current.contains(event.target)) {
        // Re-sort the list when clicking outside
        setSortedProjectList(
          sortProjectsBySelection(projectList, selectedProjects)
        );
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [projectList, selectedProjects, openFilterBoard]);

  // ========== INPUT KEY SHIELD when FilterBoard is open ==========
  // Mục tiêu: tránh handler bên ngoài "nuốt phím" khi đang gõ trong INPUT/TEXTAREA
  useEffect(() => {
    if (!openFilterBoard) return;

    const keyShield = (e) => {
      const t = e.target;
      const tag = t?.tagName;
      const isEditable =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        (t && t.isContentEditable);

      // Chỉ chắn khi đang gõ trong vùng nhập liệu
      if (isEditable) {
        if (typeof e.stopImmediatePropagation === "function") {
          e.stopImmediatePropagation();
        } else {
          e.stopPropagation();
        }
        // KHÔNG preventDefault -> để input vẫn nhận và hiển thị ký tự
      }
    };

    // capture=true để chắn sớm trước khi bubble tới bất kỳ handler nào khác
    document.addEventListener("keydown", keyShield, true);
    return () => document.removeEventListener("keydown", keyShield, true);
  }, [openFilterBoard]);
  // ===============================================================

  useEffect(() => {
    const defaultRange = getDefaultDateRange();
    setStartDate(
      savedFilterValues?.startDate
        ? new Date(savedFilterValues.startDate)
        : defaultRange.start
    );
    setEndDate(
      savedFilterValues?.endDate
        ? new Date(savedFilterValues.endDate)
        : defaultRange.end
    );
    setSelectedProjects(
      (savedFilterValues?.appBundleIds || []).map((item) => ({
        app_bundle_id: item,
      }))
    );
    setGroupBy(savedFilterValues?.groupBy ?? defaultGroupBy);
  }, [savedFilterValues, filtersLoaded]);

  // Default: select all projects when there is no saved selection (run once)
  useEffect(() => {
    const hasSavedSelection = Array.isArray(savedFilterValues?.appBundleIds);
    if (
      !hasSavedSelection &&
      !initialSelectionAppliedRef.current &&
      (sortedProjectList?.length || 0) > 0
    ) {
      setSelectedProjects(
        sortedProjectList.map((p) => ({ app_bundle_id: p.app_bundle_id }))
      );
      initialSelectionAppliedRef.current = true;
    }
  }, [savedFilterValues, sortedProjectList]);

  // Totals for footer (bottom, fixed, non-scrollable)
  const totals = useMemo(() => {
    const list = Array.isArray(sortedProjectList) ? sortedProjectList : [];
    const sum = (f) => list.reduce((acc, r) => acc + (Number(r?.[f]) || 0), 0);
    return {
      revenue: sum("revenue"),
      cost: sum("cost"),
      profit: sum("profit"),
      ad_revenue: sum("ad_revenue"),
      iap_revenue: sum("iap_revenue"),
      installs: sum("installs"),
      iap_count: sum("iap_count"),
    };
  }, [sortedProjectList]);

  const footerGroup = useMemo(() => (
    <ColumnGroup>
      <Row>
        {/* selection checkbox column placeholder */}
        <Column footer="" footerStyle={{ width: "3rem", backgroundColor: "#ffffff" }} />
        {/* Project column footer label */}
        <Column footer={<div className="font-semibold text-gray-800 text-center">Total</div>} footerStyle={{ backgroundColor: "#ffffff" }} />
        {/* Revenue */}
        <Column
          footer={
            <div className="text-right">
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-lg text-sm font-medium">
                ${ (totals.revenue || 0).toFixed(1) }
              </span>
            </div>
          }
          footerStyle={{ textAlign: "right", backgroundColor: "#ffffff" }}
        />
        {/* Cost */}
        <Column
          footer={
            <div className="text-right">
              <span className="bg-red-100 text-red-800 px-2 py-1 rounded-lg text-sm font-medium">
                ${ (totals.cost || 0).toFixed(1) }
              </span>
            </div>
          }
          footerStyle={{ textAlign: "right", backgroundColor: "#ffffff" }}
        />
        {/* Profit */}
        <Column
          footer={
            <div className="text-right">
              <span
                className={`px-2 py-1 rounded-lg text-sm font-medium ${
                  (totals.profit || 0) >= 0
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                ${ (totals.profit || 0).toFixed(1) }
              </span>
            </div>
          }
          footerStyle={{ textAlign: "right", backgroundColor: "#ffffff" }}
        />
        {/* Ad Revenue */}
        <Column
          footer={
            <div className="text-right">
              <span className="px-2 py-1 rounded-lg text-sm font-medium">
                ${ (totals.ad_revenue || 0).toFixed(1) }
              </span>
            </div>
          }
          footerStyle={{ textAlign: "right", backgroundColor: "#ffffff" }}
        />
        {/* IAP Revenue */}
        <Column
          footer={
            <div className="text-right">
              <span className="px-2 py-1 rounded-lg text-sm font-medium">
                ${ (totals.iap_revenue || 0).toFixed(1) }
              </span>
            </div>
          }
          footerStyle={{ textAlign: "right", backgroundColor: "#ffffff" }}
        />
        {/* Installs */}
        <Column
          footer={
            <div className="text-right">
              <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-lg text-sm font-medium">
                {(totals.installs || 0).toLocaleString()}
              </span>
            </div>
          }
          footerStyle={{ textAlign: "right", backgroundColor: "#ffffff" }}
        />
        {/* DAU -> '-' */}
        <Column footer="-" footerStyle={{ textAlign: "center", backgroundColor: "#ffffff" }} />
        {/* eCPI -> '-' */}
        <Column footer="-" footerStyle={{ textAlign: "center", backgroundColor: "#ffffff" }} />
        {/* eCPM -> '-' */}
        <Column footer="-" footerStyle={{ textAlign: "center", backgroundColor: "#ffffff" }} />
        {/* IAP Count */}
        <Column
          footer={
            <div className="text-right">
              <span className="text-gray-700 font-medium">
                {(totals.iap_count || 0).toLocaleString()}
              </span>
            </div>
          }
          footerStyle={{ textAlign: "right", backgroundColor: "#ffffff" }}
        />
        {/* Pay Rate -> '-' */}
        <Column footer="-" footerStyle={{ textAlign: "center", backgroundColor: "#ffffff" }} />
      </Row>
    </ColumnGroup>
  ), [totals]);

  const [myProjectList, setMyProjectList] = useState([]);

  useEffect(() => {
    let ignore = false;
    const fetchGames = async () => {
      try {
        const response = await fetch(
          `${window.env.API_URL}/api/game-list/project-platforms/`
        );
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        if (!ignore) setMyProjectList(Array.isArray(data) ? data : []);
      } catch (error) {
        if (!ignore) console.error("Error fetching games:", error);
      }
    };
    fetchGames();
    return () => {
      ignore = true;
    };
  }, []);

  const filterData = () => {
    const ticket = {
      ...savedFilterValues,
      startDate: startDate,
      endDate: endDate,
      appBundleIds: selectedProjects
        .filter((x) => x)
        .map((item) => item.app_bundle_id),
      groupBy: groupBy,
    };

    let change = false;
    Object.entries(ticket).forEach(([key, value]) => {
      if (
        savedFilterValues &&
        JSON.stringify(savedFilterValues[key]) != JSON.stringify(value)
      ) {
        change = true;
      }
    });

    if (!change && savedFilterValues) {
      return {
        ticket: ticket,
        validate: true,
        message: "CANCEL",
      };
    }
    return {
      ticket: ticket,
      validate: true,
      message: "OK",
    };
  };
  const onRefresh = (e) => {
    const data = filterData();
    if (!data.validate) {
      return;
    }
    if (data.message == "CANCEL") {
      onClose({ status: "SAVED" });
      return;
    }
    localStorage.setItem(localKey.filterValue, JSON.stringify(data.ticket));
    const timestamp = JSON.stringify(Date.now());
    localStorage.setItem(localKey.filterId, timestamp);
    const params = new URLSearchParams(window.location.search);
    params.set(localKey.filterValue, JSON.stringify(data.ticket));
    params.set(localKey.filterId, timestamp);
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${params.toString()}`
    );
    onClose({ status: "SAVED" });
  };

  const handleOnFilterBoardClose = (e) => {
    setOpenFilterBoard(false);
    onFilterBoardOpenChange?.(false); // báo ra ngoài
    if (e.status === "SAVED") {
      // Trigger refresh of the main overview data
      onClose({ status: "SAVED" });
    }
  };

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-md" style={{ background: 'var(--ov-primary)' }}>
            <FaFilter className="text-lg sm:text-xl text-white" />
          </div>
          <div>
            <h2 className="text-md font-bold text-gray-800">Project Overview</h2>
            <p className="text-xs text-gray-500">
              Configure filters and explore project metrics
            </p>
          </div>
        </div>

        {/* Filter Controls moved to top right */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 py-2 rounded-md">
            <FaCalendarAlt style={{ color: 'var(--ov-primary)' }} />
            <MyDateRangePicker
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              className="text-sm"
              vertical={true}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Button
              icon="pi pi-filter"
              label="Filters"
              onClick={() => {
                setOpenFilterBoard(true);
                onFilterBoardOpenChange?.(true); // báo ra ngoài ngay khi mở
              }}
              outlined
            />
            {appliedAdvancedFilterCount > 0 && (
              <span className="text-gray-500 rounded pl-4 py-0.5 text-xs ml-[-10px]">
                + {appliedAdvancedFilterCount} filter{appliedAdvancedFilterCount > 1 ? "s" : ""}
              </span>
            )}
          </div>
          <Button
            icon={<HiOutlineRefresh className="text-lg" />}
            label="Refresh"
            className="gap-1 text-white border-0 px-4 py-2 rounded-md transition-all duration-200 shadow-lg hover:shadow-xl hover:opacity-95"
            
            onClick={onRefresh}
          />
        </div>
      </div>

      <div className="relative" ref={tableRef}>
        <InsetSpinner loading={fetchingChartData} />
        <DataTable
          value={sortedProjectList}
          size="small"
          emptyMessage="No project found."
          scrollable
          scrollHeight="500px"
          virtualScrollerOptions={{ itemSize: 44, delay: 0, showLoader: true }}
          footerColumnGroup={footerGroup}
          selectionMode="checkbox"
          dataKey="app_bundle_id"
          selection={selectedProjects}
          onSelectionChange={(e) => {
            // any user change should prevent re-auto-selecting
            initialSelectionAppliedRef.current = true;
            setSelectedProjects(e.value);
          }}
          showGridlines
          className="modern-datatable compact-table-rows"
        >
          <Column
            selectionMode="multiple"
            headerStyle={{ width: "3rem", backgroundColor: "#f8fafc" }}
            bodyStyle={{ backgroundColor: "#f8fafc" }}
          />
          <Column
            field="app_full_name"
            header="Project"
            sortable
            headerStyle={{ backgroundColor: "#f8fafc", fontWeight: "bold" }}
            body={(rowData) => {
              const project = myProjectList.find(
                (game) => game.app_bundle_id === rowData.app_bundle_id
              );
              const iconSrc = project?.project?.icon_url;
              const url = project?.app_id ? `/${project?.app_id}/exploration` : null;
              return (
                <div className="flex items-center space-x-3 py-1">
                  {iconSrc && (
                    <img
                      src={iconSrc}
                      alt={rowData.app_full_name}
                      className="w-10 h-10 rounded-2xl shadow-sm object-cover"
                    />
                  )}
                  <div>
                    <Link
                      to={url}
                      className={`font-medium ${
                        url ? "text-gray-600 hover:opacity-80" : "text-gray-800"
                      }`}
                    >
                      {rowData.app_full_name}
                    </Link>
                  </div>
                </div>
              );
            }}
          />
          <Column
            field="revenue"
            header={
              <div className="flex items-center space-x-1">
                <FaDollarSign style={{ color: 'var(--ov-success)' }} />
                <span>Total Revenue</span>
              </div>
            }
            sortable
            headerStyle={{ backgroundColor: "#f0fDf4", fontWeight: "bold" }}
            body={(rowData) => (
              <div className="text-right">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-lg text-sm font-medium">
                  ${(rowData.revenue || 0).toFixed(1)}
                </span>
              </div>
            )}
          />
          <Column
            field="cost"
            header={
              <div className="flex items-center space-x-1">
                <FaArrowDown style={{ color: 'var(--ov-danger)' }} />
                <span>Total Cost</span>
              </div>
            }
            sortable
            headerStyle={{ backgroundColor: "#fef2f2", fontWeight: "bold" }}
            body={(rowData) => (
              <div className="text-right">
                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-lg text-sm font-medium">
                  ${(rowData.cost || 0).toFixed(1)}
                </span>
              </div>
            )}
          />
          <Column
            field="profit"
            header={
              <div className="flex items-center space-x-1">
                <IoTrendingUp style={{ color: 'var(--ov-success)' }} />
                <span>Profit</span>
              </div>
            }
            sortable
            headerStyle={{ backgroundColor: "#f0fdf4", fontWeight: "bold" }}
            body={(rowData) => (
              <div className="text-right">
                <span
                  className={`px-2 py-1 rounded-lg text-sm font-medium ${
                    (rowData.profit || 0) >= 0
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  ${(rowData.profit || 0).toFixed(1)}
                </span>
              </div>
            )}
          />
          <Column
            field="ad_revenue"
            header={
              <div className="flex items-center space-x-1">
                <FaDollarSign className="text-gray-700" />
                <span>Ad Revenue</span>
              </div>
            }
            sortable
            headerStyle={{ backgroundColor: "#ffffffff", fontWeight: "bold" }}
            body={(rowData) => (
              <div className="text-right">
                <span className="px-2 py-1 rounded-lg text-sm font-medium">
                  ${(rowData.ad_revenue || 0).toFixed(1)}
                </span>
              </div>
            )}
          />
          <Column
            field="iap_revenue"
            header={
              <div className="flex items-center space-x-1">
                <FaDollarSign className="text-gray-700" />
                <span>IAP Revenue</span>
              </div>
            }
            sortable
            headerStyle={{ backgroundColor: "#ffffffff", fontWeight: "bold" }}
            body={(rowData) => (
              <div className="text-right">
                <span className="px-2 py-1 rounded-lg text-sm font-medium">
                  ${(rowData.iap_revenue || 0).toFixed(1)}
                </span>
              </div>
            )}
          />
          <Column
            field="installs"
            header={
              <div className="flex items-center space-x-1">
                <FaChartLine style={{ color: 'var(--ov-indigo)' }} />
                <span>Installs</span>
              </div>
            }
            sortable
            headerStyle={{ backgroundColor: "#f0f9ff", fontWeight: "bold" }}
            body={(rowData) => (
              <div className="text-right">
                <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-lg text-sm font-medium">
                  {(rowData.installs || 0).toLocaleString()}
                </span>
              </div>
            )}
          />
          <Column
            field="daily_active_users"
            header={
              <div className="flex items-center space-x-1">
                <FaUsers className="text-gray-700" />
                <span>DAU</span>
              </div>
            }
            sortable
            headerStyle={{ backgroundColor: "#ffffffff", fontWeight: "bold" }}
            body={(rowData) => {
              if (rowData?.app_bundle_id === "__TOTAL__") return <span>-</span>;
              return (
                <div className="text-right">
                  <span className="px-2 py-1 rounded-lg text-sm font-medium">
                    {(rowData.daily_active_users || 0).toLocaleString()}
                  </span>
                </div>
              );
            }}
          />
          <Column
            field="eCPI"
            header={
              <div className="flex items-center space-x-1">
                <FaArrowDown style={{ color: 'var(--ov-danger)' }} />
                <span>eCPI</span>
              </div>
            }
            sortable
            headerStyle={{ backgroundColor: "#fef2f2", fontWeight: "bold" }}
            body={(rowData) => {
              if (rowData?.app_bundle_id === "__TOTAL__") return <span>-</span>;
              return (
                <div className="text-right">
                  <span className="bg-red-100 text-red-800 px-2 py-1 rounded-lg text-sm font-medium">
                    ${(rowData.eCPI || 0).toFixed(2)}
                  </span>
                </div>
              );
            }}
          />
          <Column
            field="eCPM"
            header={
              <div className="flex items-center space-x-1">
                <FaDollarSign style={{ color: 'var(--ov-success)' }} />
                <span>eCPM</span>
              </div>
            }
            sortable
            headerStyle={{ backgroundColor: "#f0fDf4", fontWeight: "bold" }}
            body={(rowData) => {
              if (rowData?.app_bundle_id === "__TOTAL__") return <span>-</span>;
              return (
                <div className="text-right">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded-lg text-sm font-medium">
                    ${(rowData.eCPM || 0).toFixed(2)}
                  </span>
                </div>
              );
            }}
          />
          <Column
            field="iap_count"
            header="IAP Count"
            sortable
            headerStyle={{ backgroundColor: "#f8fafc", fontWeight: "bold" }}
            body={(rowData) => (
              <div className="text-right">
                <span className="text-gray-700 font-medium">
                  {(rowData.iap_count || 0).toLocaleString()}
                </span>
              </div>
            )}
          />
          <Column
            field="pay_rate"
            header="Pay Rate"
            sortable
            headerStyle={{ backgroundColor: "#ffffffff", fontWeight: "bold" }}
            body={(rowData) => {
              if (rowData?.app_bundle_id === "__TOTAL__") return <span>-</span>;
              return (
                <div className="text-right">
                  <span className="px-2 py-1 rounded-lg text-sm font-medium">
                    {((rowData.pay_rate || 0) * 100).toFixed(3)}%
                  </span>
                </div>
              );
            }}
          />
        </DataTable>
      </div>

      {/* Filter Board Modal */}
      {openFilterBoard && (
        <MyFilterBoard
          onClose={handleOnFilterBoardClose}
          filters={filters}
          fetchingFilters={fetchingFilters}
          localKey={localKey}
          keepFilterKeys={["startDate", "endDate", "appBundleIds", "groupBy"]}
          tabs_={{
            "General filters": ["country"],
            "MKT filters": ["channel", "campaign", "adgroup", "creative"],
          }}
          hideTabs_={["User segment", "MKT filters"]}
          keyDateFilterType={null}
        />
      )}
    </div>
  );
});

// Add compact row style
const style = document.createElement("style");
style.innerHTML = `
.compact-table-rows .p-datatable-tbody > tr > td, .compact-table-rows .p-datatable-thead > tr > th {
  padding-top: 2px !important;
  padding-bottom: 2px !important;
  font-size: 13px !important;
  min-height: 8px !important;
}
`;
if (
  typeof window !== "undefined" &&
  !document.getElementById("compact-table-rows-style")
) {

  style.id = "compact-table-rows-style";
  document.head.appendChild(style);
}

export default OverviewFilterPanel;
