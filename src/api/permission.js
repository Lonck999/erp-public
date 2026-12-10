import axios from "axios";

export const apiGetPermissionAsync = (param) => {
  return axios.get(
    `/Permission/getPermissionAsync?Keyword=${param.keyword ?? ""}&CompanyId=${
      param.companyId ?? ""
    }&PermissionId=${param.permissionId ?? ""}&IsPage=${
      param.isPage ?? ""
    }&CurrentPage=${param.currentPage ?? ""}&PageSize=${
      param.pageSize ?? ""
    }&OrderBy=${param.orderBy ?? ""}&IsDesc=${param.isDesc ?? ""}`
  );
};

export const getPermissionAsync = (param) => {
  return axios.get("/Permission/getPermissionAsync", {
    params: {
      Keyword: param.keyword,
      CompanyId: param.companyId,
      IsEnterpriseAdmin: param.isEnterpriseAdmin,
      PermissionId: param.permissionId,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    },
  });
};

// Edit
export const getDropdownPermissionMenuAsync = () => {
  return axios.get("/Common/dropdownPermissionMenuAsync");
};

export const putPermissionAsync = (param) => {
  return axios.put("/Permission/putPermissionAsync", param);
};

export const postPermissionAsync = (param) => {
  return axios.post("/Permission/postPermissionAsync", param);
};

export const deletePermissionAsync = (permissionId) => {
  return axios.delete("/Permission/deletePermissionAsync", {
    params: { permissionId: permissionId },
  });
};

// Employee
export const getPermissionEmployeeAsync = (param) => {
  return axios.get("/PermissionEmployee/getPermissionEmployeeAsync", {
    params: {
      CompanyId: param.companyId?? "",
      CurrentPage: param.currentPage,
      DepartmentId: param.departmentId?? "",
      IsDesc: param.isDesc,
      IsPage: param.isPage,
      Keyword: param.keyword,
      OrderBy: param.orderBy,
      PageSize: param.pageSize,
      PermissionId: param.permissionId,
    },
  });
};

export const deletePermissionEmployeeAsync = (permissionId, employeeId) => {
  return axios.delete("/PermissionEmployee/deletePermissionEmployeeAsync", {
    params: {
      permissionId: permissionId,
      employeeId: employeeId,
    },
  });
};

// Employee Edit
// 已選取
export const getDropdownPermissionEmployeesHadAsync = (param) => {
  return axios.get("/Common/dropdownPermissionEmployeesHadAsync", {
    params: {
      permissionId: param.permissionId,
      companyId: param.companyId,
      departmentId: param.departmentId,
      keyword: param.keyword,
    },
  });
};

// 未選取
export const getDropdownPermissionEmployeesNotHadAsync = (param) => {
  return axios.get("/Common/dropdownPermissionEmployeesNotHadAsync", {
    params: {
      companyId: param.companyId,
      departmentId: param.departmentId,
      keyword: param.keyword,
    },
  });
};

// 修改
export const putPermissionEmployeeAsync = (permissionId, employees) => {
  return axios.put("/PermissionEmployee/putPermissionEmployeeAsync", {
    permissionId,
    employees,
  });
};
