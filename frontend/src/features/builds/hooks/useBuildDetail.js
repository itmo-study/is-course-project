import {useEffect, useState} from "react";

export function useBuildDetail(load, side, buildId) {
    const [data, setData] = useState();
    const [error, setError] = useState(null);
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;

        load(side, buildId, signal).then(value => {
            if (!signal.aborted) setData(value);
        }).catch(error => {
            if (!signal.aborted) setError(error.message);
        });

        return () => controller.abort();
    }, [load, side, buildId, revision]);

    const retry = () => {
        setError(null);
        setRevision(value => value + 1);
    };

    return {data, setData, error, retry, isLoading: data === undefined && !error};
}
