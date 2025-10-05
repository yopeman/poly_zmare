import { unprotectedApi } from "./api"

export const searchMezmur = async ({query = '', limit = '', page = '', setLoading=(val)=>{}, setError=(val)=>{}}) => {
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