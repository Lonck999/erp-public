import axios from "axios";

export const apiLogin = (account, pin, e) => {
  return axios.get(`/Account/login?a=${account}&p=${pin}&e=${e}`);
};

export const apiGetCurrentTimeAsync = () => {
  return axios.get(`/Account/GetCurrentTimeAsync`);
};

export const apiGetEncryptAsync = () => {
  return axios.get(`/Account/GpsEncrypt`);
};

export const apiGetForgetPd = (engName, account) => {
  return axios.get(`/Account/forgetPd?engName=${engName}&account=${account}`);
};

export const apiPutUpdatePd = (param) => {
  return axios.put(`/Account/fUpdatePd`, param);
};

export const apiUpdatePd = (param) => {
  return axios.put("/Account/UpdatePd", param);
};
