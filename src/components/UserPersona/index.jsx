import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import ErrorMessage from "../ErrorMessage";
import { Paginator } from "primereact/paginator";
import InsetSpinner from "../InsetSpinner";
import { selectUserPersona } from "../../action/UserPersonaSelect";
import UserPersonaFilterBoard from "./UserPersonaFilterBoard";
import { InputText } from "primereact/inputtext";
import MyFilterBoard from "../MyFilterBoard";

function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

function UserPersonaUserList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();

  const [itemList, setItemList] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingList, setFetchingList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(50);

  const [showFilter, setShowFilter] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const isFirstRun = useRef(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 1500);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  const filters = useSelector((state) => state.filter.filters) || {};
  const fetchingFilters = !filters;

  const saveFilterKey = {
    filterValue: "savedUserPersonaFilterValues",
    filterId: "savedUserPersonaFilterId",
  };
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const settingLs = [saveFilterKey.filterValue, saveFilterKey.filterId];
    let settingsFromUrl = false;
    for (const settingKey of settingLs) {
      const settingVal = params.get(settingKey);
      if (settingVal) {
        settingsFromUrl = true;
      }
    }
    if (settingsFromUrl) {
      for (const settingKey of settingLs) {
        const settingVal = params.get(settingKey);
        if (settingVal) {
          localStorage.setItem(settingKey, settingVal);
        }
      }
    } else {
      const params = new URLSearchParams(window.location.search);
      for (const settingKey of settingLs) {
        params.set(settingKey, localStorage.getItem(settingKey));
      }
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params.toString()}`
      );
    }
  }, []);
  useEffect(() => {
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (prevGameIdRef.current) {
        const settingLs = [saveFilterKey.filterValue, saveFilterKey.filterId];
        for (const settingKey of settingLs) {
          localStorage.removeItem(settingKey);
        }
      }
    }
  }, [selectedGame]);

  const formatLocalDate = useCallback((date) => {
    const d = new Date(date);
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }, []);

  const getFilterValues = useCallback(() => {
    const savedValues = JSON.parse(
      localStorage.getItem(saveFilterKey.filterValue)
    );
    const filterId = JSON.parse(localStorage.getItem(saveFilterKey.filterId));

    // For UserPersona, we use Install Date as primary, so we need to check both startDate and installStartDate
    // Priority: installStartDate/installEndDate > startDate/endDate (for backward compatibility)
    const primaryStartDate =
      savedValues?.installStartDate || savedValues?.startDate || new Date();
    const primaryEndDate =
      savedValues?.installEndDate || savedValues?.endDate || new Date();

    return [
      {
        project: selectedGame?.id,
        start_date: formatLocalDate(primaryStartDate),
        end_date: formatLocalDate(primaryEndDate),
        date_diff: (savedValues?.dateDiff || []).join(","),
        session: (savedValues?.session || []).join(","),
        ab_test: savedValues?.experiment,
        variant: (savedValues?.variant || []).join(","),
        version: (savedValues?.version || []).join(","),
        country: (savedValues?.country || []).join(","),
        channel: (savedValues?.channel || []).join(","),
        campaign: (savedValues?.campaign || []).join(","),
        adgroup: (savedValues?.adgroup || []).join(","),
        creative: (savedValues?.creative || []).join(","),
        include_segment: (savedValues?.includeSegment || []).join(","),
        exclude_segment: (savedValues?.excludeSegment || []).join(","),
        segment_date_diff: savedValues?.segmentDateDiff,
      },
      filterId,
    ];
  }, [saveFilterKey, selectedGame, formatLocalDate]);

  useEffect(() => {
    const fetchTickets = async (page, ticketPerPage) => {
      if (!selectedGame) return;
      setFetchingList(true);
      try {
        const base_url = window.env.API_URL;
        const [body, filterId] = getFilterValues();
        let url_builder = `${base_url}/api/user-persona/user-list?page=${page}&limit=${ticketPerPage}`;
        if (filterId) url_builder += `&filterId=${filterId}`;
        if (!isFirstRun.current) {
          url_builder += `&refresh=true`;
        }
        if (debouncedSearch) {
          url_builder += `&search=${encodeURIComponent(debouncedSearch)}`;
        }
        if (sortField && sortOrder) {
          url_builder += `&sort_column=${sortField}&sort_direction=${
            sortOrder == 1 ? "asc" : "desc"
          }`;
        }
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(body),
        });
        if (response.ok) {
          const data = await response.json();
          setItemList(data.results || []);
          setTotalItems(data.total || 0);
          isFirstRun.current = false;
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        setError(error);
      } finally {
        setFetchingList(false);
      }
    };

    fetchTickets(page, ticketPerPage);
    dispatch(selectUserPersona(null));
  }, [
    page,
    ticketPerPage,
    selectedGame,
    refreshCount,
    debouncedSearch,
    sortField,
    sortOrder,
  ]);

  useEffect(() => {
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id) {
        if (prevGameIdRef.current) {
          navigate(`/${selectedGame.app_id}/user-persona`);
        }
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [selectedGame]);

  const onPageChange = useCallback((e) => {
    setFirst(e.first);
    setPage(e.page + 1);
    setTicketPerPage(e.rows);
  }, []);
  const onSort = (e) => {
    // If the user clicks a new column, default to descending (-1)
    if (e.sortField !== sortField) {
      setSortField(e.sortField);
      setSortOrder(-1);
    } else {
      // Toggle sort order if the same column is clicked again
      setSortOrder((prev) => (prev === -1 ? 1 : -1));
    }
    setFirst(0);
    setPage(1);
  };

  const closeFilterBoard = useCallback((e) => {
    setShowFilter(false);
    if (e.status === "SAVED") setRefreshCount((c) => c + 1);
  }, []);

  const rowSelected = useCallback(
    (e) => {
      dispatch(selectUserPersona(e.value));
      navigate(
        `/${selectedGame.app_id}/user-persona/detail?user_pseudo_id=${e.value.user_pseudo_id}&install_date=${e.value.install_date}`
      );
    },
    [dispatch, navigate, selectedGame]
  );

  const savedValues = JSON.parse(
    localStorage.getItem(saveFilterKey.filterValue)
  );
  useEffect(() => {
    if (!savedValues) {
      const getDefaultDates = () => {
        const end = new Date();
        end.setDate(end.getDate() - 0); // today
        const start = new Date(end);
        start.setDate(start.getDate() - 1); // yesterday
        // For UserPersona, set installStartDate/installEndDate as primary
        return {
          installStartDate: start,
          installEndDate: end,
          dateFilterType: "install", // explicitly set install as default
        };
      };
      const init = getDefaultDates();
      localStorage.setItem(saveFilterKey.filterValue, JSON.stringify(init));
    } else {
      // Migration: if savedValues has startDate but no installStartDate, migrate the data
      if (savedValues.startDate && !savedValues.installStartDate) {
        const migratedValues = {
          ...savedValues,
          installStartDate: savedValues.startDate,
          installEndDate: savedValues.endDate,
          dateFilterType: "install",
          // Keep original startDate/endDate as null for Activity Date
          startDate: null,
          endDate: null,
        };
        localStorage.setItem(
          saveFilterKey.filterValue,
          JSON.stringify(migratedValues)
        );
      }
    }
  }, []);
  // Get startDate and endDate from localStorage or use yesterday
  const getInstalledAtRange = useCallback(() => {
    // For UserPersona, we use Install Date as primary, check both installStartDate and startDate for backward compatibility
    const primaryStartDate =
      savedValues?.installStartDate || savedValues?.startDate;
    const primaryEndDate = savedValues?.installEndDate || savedValues?.endDate;

    let startDateObj = primaryStartDate
      ? new Date(primaryStartDate)
      : new Date();
    let endDateObj = primaryEndDate ? new Date(primaryEndDate) : new Date();

    // Format yyyy-mm-dd
    const start = primaryStartDate
      ? formatLocalDate(primaryStartDate)
      : formatLocalDate(startDateObj);
    const end = primaryEndDate
      ? formatLocalDate(primaryEndDate)
      : formatLocalDate(endDateObj);
    return start === end ? start : `${start} - ${end}`;
  }, [savedValues, formatLocalDate]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">
              User Persona List
            </h2>
            <span className="text-gray-500 text-sm">
              Manage and search user personas
            </span>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <div className="text-gray-700 text-sm mr-2 flex flex-col leading-tight text-right">
            <span className="text-gray-700 text-xs">Installed at:</span>
            <span className="text-gray-700 text-sm font-semibold">
              {getInstalledAtRange()}
            </span>
          </div>
          <Button
            icon="pi pi-filter"
            className="p-button-outlined p-button-sm"
            onClick={() => setShowFilter(true)}
            tooltip="Edit filter"
            tooltipOptions={{ position: "bottom" }}
            label="Filter"
          />
          <Button
            icon="pi pi-refresh"
            className="p-button-outlined p-button-sm"
            onClick={() => setRefreshCount((c) => c + 1)}
            tooltip="Refresh"
            tooltipOptions={{ position: "bottom" }}
            label="Refresh"
          />
        </div>
      </div>

      {/* Filter Board */}
      {showFilter && (
        <MyFilterBoard
          localKey={saveFilterKey}
          onClose={closeFilterBoard}
          filters={filters}
          fetchingFilters={fetchingFilters}
          keyDateFilterType="install"
          tabs_={{
            "General filters": [
              "dateDiff",
              "session",
              "experiment",
              "variant",
              "version",
              "country",
            ],
          }}
        />
      )}

      {/* Data Table */}
      <div className="relative ring-1 ring-gray-200 rounded-xl bg-white shadow-sm mb-8 overflow-hidden">
        <InsetSpinner loading={fetchingList} />
        <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white px-4 py-3 border-b border-gray-100 gap-2">
          <div className="text-gray-700 text-sm font-medium">
            {totalItems > 0 ? `Users found: ${totalItems}` : "No users found."}
          </div>
          <div className="flex items-center">
            <span className="relative">
              <InputText
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search User ID"
                className="w-44 md:w-56 p-inputtext-sm pr-8 rounded-lg border-gray-200"
                aria-label="Search by User ID"
                style={{ fontSize: 14 }}
              />
              {search && (
                <span
                  className="absolute inset-y-0 right-7 flex items-center cursor-pointer"
                  onClick={() => setSearch("")}
                >
                  <i className="pi pi-times text-gray-800" />
                </span>
              )}
              <span className="absolute inset-y-0 right-2 flex items-center pointer-events-none">
                <i className="pi pi-search text-gray-400" />
              </span>
            </span>
          </div>
        </div>
        <DataTable
          value={itemList}
          selectionMode="single"
          onSelectionChange={rowSelected}
          size="small"
          showGridlines={false}
          emptyMessage="No users to display"
          className="p-datatable-sm border-0"
          scrollable
          scrollHeight="600px"
          style={{ borderRadius: 0, border: "none" }}
          tableStyle={{ minWidth: "900px" }}
          rowClassName={() => "hover:bg-blue-500 transition"}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={onSort}
        >
          <Column
            field="user_pseudo_id"
            header="User ID"
            sortable
            style={{ minWidth: 100, justifyItems: "left", paddingLeft: "2rem" }}
            body={(rowData) => (
              <span className="text-grey-700 flex ">
                {rowData.user_pseudo_id}
              </span>
            )}
          />
          <Column
            field="install_date"
            header="Install Date"
            sortable
            style={{ minWidth: 130, justifyItems: "center" }}
            body={(rowData) => (
              <span className="text-gray-700 flex">{rowData.install_date}</span>
            )}
          />
          <Column
            field="last_online"
            header="Last Online"
            sortable
            style={{ minWidth: 130, justifyItems: "center" }}
            body={(rowData) => (
              <span className="text-gray-700 flex">{rowData.last_online}</span>
            )}
          />
          <Column
            field="iap_count"
            header="IAP"
            sortable
            style={{
              minWidth: 100,
              textAlign: "center",
              justifyItems: "center",
            }}
            body={(rowData) => (
              <span className="text-gray-700 flex">{rowData.iap_count}</span>
            )}
          />
          <Column
            field="total_revenue"
            header="Revenue"
            sortable
            style={{
              minWidth: 100,
              textAlign: "center",
              justifyItems: "center",
            }}
            body={(rowData) => (
              <span className="text-green-700 flex">
                {rowData.total_revenue}
              </span>
            )}
          />
          <Column
            field="total_active_days_since_install"
            header="Active Days"
            sortable
            style={{
              minWidth: 100,
              textAlign: "center",
              justifyItems: "center",
            }}
            body={(rowData) => (
              <span className="text-gray-700">
                {rowData.total_active_days_since_install}
              </span>
            )}
          />
          {/* <Column
            field="country"
            header="Country"
            sortable
            style={{ minWidth: 70, textAlign: 'center' }}
            body={rowData => (
              <span className="text-gray-700">{rowData.country}</span>
            )}
          /> */}
        </DataTable>

        <div className="bg-gray-50 border-t border-gray-100 px-4 py-2">
          <Paginator
            first={first}
            rows={ticketPerPage}
            totalRecords={totalItems}
            rowsPerPageOptions={[20, 50, 100]}
            onPageChange={onPageChange}
            className="rounded-b-xl"
            template="RowsPerPageDropdown CurrentPageReport PrevPageLink NextPageLink"
            currentPageReportTemplate="{first} - {last} of {totalRecords}"
          />
        </div>
      </div>

      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default UserPersonaUserList;
