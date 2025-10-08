import { unprotectedApi } from "./api"
import { getDownloadMezmurs } from "./download";

export const searchMezmur = async ({query = '', limit = 10, page = 1, setLoading=(val)=>{}, setError=(val)=>{}}) => {
    try {
        setLoading(true);
        const response = await unprotectedApi.get(`/api/mezmurs?query=${query}&limit=${limit}&page=${page}`);
        return response.data;
    } catch (error) {
        console.log(error);
        // return error.response?.data.message || error.message || 'Mezmur searching is faild'
        setError(error);
        return null;
    } finally {
        setLoading(false);
    }
}

export const fetchLikedMezmurs = async ({listOfIds, setLoading=(val)=>{}, setError=(val)=>{}}) => {
    try {
        setLoading(true);
        const response = await unprotectedApi.get(`/api/mezmurs/saved?ids=${listOfIds.join(',')}`);
        return response.data;
    } catch (error) {
        console.log(error);
        // return error.response?.data.message || error.message || 'Mezmur searching is faild'
        setError(error);
        return null;
    } finally {
        setLoading(false);
    }
}

export const fetchDownloadMezmurs = async ({setLoading=(val)=>{}, setError=(val)=>{}}) => {
    try {
        setLoading(true);
        const response = await getDownloadMezmurs();
        console.log(response);
        
        return response;
    } catch (error) {
        console.log(error);
        // return error.response?.data.message || error.message || 'Mezmur searching is faild'
        setError(error);
        return null;
    } finally {
        setLoading(false);
    }
}