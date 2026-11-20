import React, { useState } from "react";
import { searchQuestions } from "./api/searchAPI";

const SubmitSearch = () => {
    const [search, setSearch] = useState('');
    const [res, setRes] = useState([]);

    const userSearch = async (e) => {
        e.preventDefault();
        if (!search.trim())
            return;

        try {
            const data = await searchQuestions(search);
            setRes(data);
        } catch (e) {
            setRes([]);
        }
    };

    return (
        <div>
            <form onSubmit={userSearch}>
                <input type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Q&A 검색"
                />
                <button type="submit">검색</button>
            </form>

        </div>
    )
}