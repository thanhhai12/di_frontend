import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import { selectExperiment, deselectExperiment } from '../../action/ExperimentSelect';
import InsetSpinner from '../InsetSpinner'

function AbTestExperiment() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();
  const [experimentList, setExperimentList] = useState([null, null, null, null, null]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(10);


  const savedKey = {
    // key is used in another place
    filterValue: "abOverview__FilterValues",
    filterId: "abOverview__FilterId"
  }
  useEffect(() => {
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (prevGameIdRef.current) {
        const settingLs = [
          savedKey.filterValue,
          savedKey.filterId,
        ]
        for (const settingKey of settingLs) {
          localStorage.removeItem(settingKey)
        }
      }
    }
  }, [selectedGame]);

  const rowSelected = (e) => {
    console.log(e);
    dispatch(selectExperiment(e.value.ab_test))
    navigate(`/${selectedGame.app_id}/ab-test-overview/${e.value.ab_test}`);
  }

  useEffect(() => {
    const fetchExperiments = async (page, ticketPerPage) => {
      try {
        if (!selectedGame) return
        setLoading(true)
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/experiments`
        url_builder += `?project_id=${selectedGame.id}`

        const response = await fetch(url_builder);
        if (response.ok) {
          const data = await response.json();
          setExperimentList(data);
          setLoading(false)
        } else {
          const errorData = await response.json();
          setError(errorData);
          setLoading(false)
          return;
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchExperiments(page, ticketPerPage);
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (prevGameIdRef.current && selectedGame?.id) {
        navigate(`/${selectedGame.app_id}/ab-test-overview`)
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [page, ticketPerPage, selectedGame]);

  const test = () => {
    console.log(experimentList);

  }

  return (
    <div >
      <div className='relative'>
        <InsetSpinner loading={loading} />
        <DataTable
          value={experimentList}
          selectionMode="single"
          onSelectionChange={rowSelected}
        >
          <Column field="ab_test" header="Experiment"></Column>
        </DataTable>
      </div>

      {error && (
        <ErrorMessage
          message={error}
          onClose={() => setError(null)}
          duration={10000}
        />
      )}
    </div>
  );
}

export default AbTestExperiment;