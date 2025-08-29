import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ErrorMessage from '../../ErrorMessage';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import InsetSpinner from '../../InsetSpinner';


function MetabaseEmbed() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [fetchingItemDetail, setFetchingItemDetail] = useState(false)
  const [itemDetail, setItemDetail] = useState(null)
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchItemDetail = async () => {
      try {
        setFetchingItemDetail(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/metabase/dashboards`
        url_builder += `/${id}/`
        const token = localStorage.getItem('userToken');
        const response = await fetch(url_builder, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setItemDetail(data);
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        console.error('Error fetching item:', error);
        setError(error);
      } finally {
        setFetchingItemDetail(false);
      }
    };

    fetchItemDetail();
  }, [id]);

  return (
    <div>
      <div className='flex gap-4 bg-white p-2 rounded items-center text-sm relative'>
        <InsetSpinner loading={fetchingItemDetail} />
        <Button
          icon="pi pi-arrow-left"
          label='Back'
          outlined
          onClick={() => navigate("/metabase-dashboard")}
        />
        |
        <div className='font-bold'>
          {itemDetail?.name}
        </div>
        |
        <div className='text-blue-400'>
          {itemDetail?.metabase_public_link}
        </div>
      </div>
      <iframe
        src={itemDetail?.metabase_public_link}
        title="Metabase Dashboard"
        className="w-full"
        style={{ height: "80vh" }}
      />
      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  )
}

export default MetabaseEmbed