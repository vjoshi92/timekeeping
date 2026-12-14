import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { setTokenExp } from 'store/slice/HomeSlice';
export const baseUrl = 'JMDNEW/sap/opu/odata/sap/';

const GENERIC_ERROR_MESSAGE = "An error occurred while processing your request. Please contact the support team for assistance.";

// 500/404 HTML pages, 401 and network errors have no SAP error.message.value, so build a message for them
const getErrorMessage = (error) => {
    const status = error?.originalStatus ?? error?.status;
    if (error?.data?.error?.message?.value) {
        return error.data.error.message.value;
    }
    if (status === 401 || status === 403) {
        return "Your session has expired. Please logout and login again.";
    }
    return `${GENERIC_ERROR_MESSAGE} (Error ${status})`;
};

const customBaseQuery = fetchBaseQuery({
    baseUrl,
    prepareHeaders: async (headers, { type }) => {
        if (type === "mutation") {
            const response = await fetch(
                `${baseUrl}HCMFAB_COMMON_SRV/EmployeeDetailSet?$format=json`,
                {
                    method: "GET",
                    headers: {
                        "X-CSRF-Token": "Fetch",
                    },
                }
            );

            headers.set("X-CSRF-Token", response.headers.get("X-CSRF-Token"));
        }
        headers.set("Accept", "application/json");

        return headers;
    },
});

export const baseQuery = async (args, api, extraOptions = {}) => {
    try {
        let response = "";
        if (api?.endpoint === "makeBatchCall" || api?.endpoint === "makeApprovalBatchCall"
            || api?.endpoint === "makeDeleteBatchCall") {
            response = await metadataBaseQuery(args, api, extraOptions);
        } else {
            response = await customBaseQuery(args, api, extraOptions);
        }

        const status = response?.error?.originalStatus ?? response?.error?.status;
        if (status === 401 || status === 403) {
            api.dispatch(setTokenExp(true));
        }

        return {
            data: response?.data?.d ?? response.data,
            meta: response.meta,
            error: response?.error ? getErrorMessage(response.error) : undefined,
        };
    } catch (error) {
        console.log('error', error);
        return { error: GENERIC_ERROR_MESSAGE };
    }
};

export const metaDataCustomBaseQuery = fetchBaseQuery({
    baseUrl,
    prepareHeaders: async (headers) => {

        const response = await fetch(
            `${baseUrl}HCMFAB_COMMON_SRV/EmployeeDetailSet?$format=json`,
            {
                method: "GET",
                headers: {
                    "X-CSRF-Token": "Fetch",
                },
            }
        );

        headers.set("X-CSRF-Token", response.headers.get("X-CSRF-Token"));
        // headers.set("Accept", "application/json");
        headers.set('Accept', 'application/xml');
        return headers;
    },
});

export const metadataBaseQuery = async (args, api, extraOptions = {}) => {
    try {
        const response = await metaDataCustomBaseQuery(args, api, extraOptions);
        const statusCodes = [];
        if (api?.endpoint === "makeBatchCall" || api?.endpoint === "makeApprovalBatchCall"
            || api?.endpoint === "makeDeleteBatchCall") {
            // A successful $batch is multipart text, so it lands in error.data with a 2xx status;
            // anything else (500/404 HTML page, 401...) means the whole request failed
            if (response?.error && !(response.error.originalStatus < 400 && /HTTP\/1\.1\s\d{3}/.test(response.error.data))) {
                return { error: response.error };
            }
            if (response?.error) {
                for (const match of response.error.data.matchAll(/HTTP\/1\.1\s(\d{3})\s/g)) {
                    statusCodes.push(parseInt(match[1], 10));
                }
            }
            if (statusCodes.length > 0) {
                const errorCodes = statusCodes.filter(x => (x === 400 || x === 404 || x === 500));
                if (errorCodes && errorCodes?.length > 0) {
                    return {
                        error: {
                            data: {
                                error: {
                                    message: {
                                        value:
                                            "An error occurred while processing your request. Please contact the support team for assistance."
                                    }

                                }
                            }
                        }
                    }
                }
                console.log(`Batch call: HTTP Status Code: ${statusCodes}`);
            }
        }

        return { data: response?.data?.d ?? response.data };
    } catch (error) {
        console.log('error', error);
    }
};
