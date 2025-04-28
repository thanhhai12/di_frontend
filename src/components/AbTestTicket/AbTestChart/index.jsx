import { Chart } from 'primereact/chart';
import { useEffect, useState } from 'react';


function AbTestChart() {
    return (
        <div className='flex flex-col gap-y-5'>
            <div className='text-2xl font-bold'>AbTest Chart</div>
            <div className='flex flex-col gap-y-5'>
                <div className='bg-white dark:bg-gray-800 shadow-lg rounded-sm border border-gray-200 dark:border-gray-700 p-6'>
                    <Chart type="line" data={""} options={""} />
                </div>
            </div>
        </div>
    );
}

export default AbTestChart;