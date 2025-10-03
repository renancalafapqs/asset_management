import { useState, useEffect } from 'react';

const CurrentDateTime = () => {
    const [currentDateTime, setCurrentDateTime] = useState(new Date());

    useEffect(() => {
        const intervalId = setInterval(() => {
            setCurrentDateTime(new Date());
        }, 1000);

        // Cleanup interval on component unmount
        return () => clearInterval(intervalId);
    }, []);

    return <p className='text-[13px] no-print' suppressHydrationWarning>{currentDateTime.toLocaleString()}</p>
};

export default CurrentDateTime;
