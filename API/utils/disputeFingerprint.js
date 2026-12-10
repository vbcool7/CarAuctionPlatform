
export const disputeFingerprint = (d) => [
    d.status,
    d.history?.length || 0,
    d.response?.at ? new Date(d.response.at).getTime() : 0,
    d.adminNotes?.length || 0,
    d.resolution?.at ? new Date(d.resolution.at).getTime() : 0,
].join('|');