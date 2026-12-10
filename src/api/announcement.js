import axios from "axios";

export const apiPostAnnouncementAsync = (param) => {
  return axios.post("/Announcement/postAnnouncementAsync", param);
};

export const apiPutAnnouncementAsync = (param) => {
  return axios.put("/Announcement/putAnnouncementAsync", param);
};

export const apiGetAnnouncementAsync = (param) => {
  return axios.get(
    `/Announcement/getAnnouncementAsync?AnnouncementId=${param.announcementId??""}&Keyword=${param.keyword}&SearchStartDate=${param.searchStartDate}&SearchEndDate=${param.searchEndDate}&DepartmentId=${param.departmentId??""}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const apiGetAnnouncementFrontAsync = (param) => {
  return axios.get(
    `/Announcement/getAnnouncementFrontAsync?size=${param.size}`
  );
};

export const apiDeleteAnnouncementAsync = (param) => {
  return axios.delete(
    `/Announcement/deleteAnnouncementAsync?announcementId=${param.announcementId}`
  );
};