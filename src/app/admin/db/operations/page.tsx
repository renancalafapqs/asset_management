import React, { Suspense } from 'react';
import OperationDataProvider from "./_components/data-provider";

export default function OperationsPage() {

    return (
        <Suspense fallback={<div>Loading...</div>}>
            <OperationDataProvider />
        </Suspense>
    )
}