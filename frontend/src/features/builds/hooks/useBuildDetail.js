import {useEffect, useState} from "react";

export function useBuildDetail(load, side, buildId) {
    const [result, setResult] = useState({isLoading: true});
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;

        load(side, buildId, signal).then(data => {
            if (!signal.aborted) setResult({data});
        }).catch(error => {
            if (!signal.aborted) setResult({error: error.message});
        });

        return () => controller.abort();
    }, [load, side, buildId, revision]);

    const reload = () => {
        setResult(previous => ({data: previous.data, isLoading: true}));
        setRevision(value => value + 1);
    };

    return {...result, reload, setData: data => setResult({data})};
}
