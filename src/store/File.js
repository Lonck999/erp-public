import { defineStore } from "pinia";
import { ref, shallowRef } from "vue";
import { useCloned, useObjectUrl } from "@vueuse/core";
// import {
//   apiPostFileUpload,
//   apiPostFileDelete,
//   apiPutFileUpdate,
// } from "@/api/general";
import { getBase64 } from "@/assets/js/common.js";

export const useFileStore = defineStore("useFileStore", () => {
  // upload setting -------
  const file_mb = 30;
  const file_sizeLimit = 1024 * 1024 * file_mb;
  const file_supported = [
    "jpg",
    "jpeg",
    "png",
    "pdf",
    "doc",
    "docx",
    "txt",
    "JPG",
    "JPEG",
    "PNG",
    "PDF",
    "DOC",
    "DOCX",
    "TXT",
  ];
  const file_typeMsg = ".jpg, .jpeg, .png, .pdf, .doc, .docx, .txt";
  const file_typeErrMsg =
    "檔案格式只接受.jpg, .jpeg, .png, .pdf, .doc, .docx, .txt";
  const file_sizeErrMsg = `檔案需小於${file_mb}Mb`;

  const img_mb = 3;
  const img_sizeLimit = 1024 * 1024 * img_mb;
  const img_supported = ["jpg", "jpeg", "png", "JPG", "JPEG", "PNG"];
  const img_typeMsg = ".jpg, .jpeg, .png";
  const img_typeErrMsg = "圖片格式只接受.jpg, .jpeg, .png";
  const img_sizeErrMsg = `圖片需小於${img_mb}Mb`;




  // 以下無使用-----------------------------------------------------
  // -----------------------------------------------------
  const file_dataStandard = {
    fileBase64String: "",
    fileId: null,
    fileName: "",
    filePath: "",
    fileType: "",
  };

  // general Fn  -------
  const Fn_upload = async (event, sizeLimit, typeSupported, dataSource) => {
    const file = event?.target?.files?.[0];
    if (file?.size > sizeLimit) return false;
    if (!typeSupported.includes(file?.name.split(".").at(-1))) return false;

    const previewUrl = window.URL.createObjectURL(file);
    dataSource.fileId = 0;
    dataSource.fileName = file.name;
    dataSource.filePath = previewUrl;
    dataSource.fileType = file.name.split(".").at(-1);
    dataSource.fileBase64String = await getBase64(event.target.files[0]);

    window.URL.revokeObjectURL(previewUrl);
    return true;
  };

  const Fn_delete = (dataSource) => {
    dataSource.fileId = 0;
    dataSource.fileName = "";
    dataSource.filePath = "";
    dataSource.fileType = "";
    dataSource.fileBase64String = "";
  };

  const Fn_fileCheck = (
    pageType,
    data,
    upload_standard,
    promiseList,
    deleteId
  ) => {
    if (data?.fileId !== 0) return;
    if (data.fileName) {
      const param = {
        ...data,
        ...upload_standard,
        primaryKey: primaryKey.value,
      };

      promiseList.push(postFileUpload(param));
    } else if (pageType === "edit") {
      const param = {
        ...upload_standard,
        fileId: [deleteId],
        primaryKey: primaryKey.value,
      };

      promiseList.push(postFileDelete(param));
    }
  };

  // 中英文檔案 共用 Function
  const int_file_box = {
    CN: { lang: "CN", file: { ...file_dataStandard } },
    ENG: { lang: "ENG", file: { ...file_dataStandard } },
  };
  const { cloned: file_box, sync: intFileBox } = useCloned(int_file_box);

  const dataTrans_getPut = (dataSrc, dataStore, files) => {
    if (!dataSrc) return;

    Object.keys(dataSrc).forEach((item) => {
      if (files.includes(item)) return fileTrans(item);
      dataStore[item] = dataSrc[item];
    });

    function fileTrans(key) {
      const source = dataSrc[key];
      if (!source?.fileName) return;

      const lang = key.split("_").at(1);
      const type = key.split("_").at(0);
      const file_store = file_box.value[lang][type];

      Object.keys(file_store).forEach((item) => {
        if (source[item]) file_store[item] = source[item];
      });

      file_store.fileType = file_store.fileName.split(".").at(-1);
    }
  };

  // create object url trick -------
  const event_CN = shallowRef(null);
  const event_ENG = shallowRef(null);
  const event_mono = shallowRef(null);
  const url_mono = useObjectUrl(event_mono);
  const url_CN = useObjectUrl(event_CN);
  const url_ENG = useObjectUrl(event_ENG);
  const intURL = () => {
    event_CN.value = null;
    event_ENG.value = null;
    event_mono.value = null;
  };

  // pure file upload -------
  const Fn_fileUpload = async (
    event,
    dataStore,
    Fn_fileDelete,
    afterChange
  ) => {
    const file = event?.target?.files?.[0];
    if (file?.size > file_sizeLimit) return Fn_fileDelete(lang);
    if (!file_supported.includes(file?.name.split(".").at(-1)))
      return Fn_fileDelete(dataStore);

    if (file) {
      // afterChange();
      event_mono.value = file;
      dataStore.filePath = url_mono;
      dataStore.oriFileName = file.name;
      dataStore.fileExtension = file.name.split(".").at(-1);
      dataStore.baseString = await getBase64(event.target.files[0]);
    } else Fn_fileDelete();
  };

  // const Fn_fileDelete = (dataStore) => {
  //   dataStore = {
  //     filePath: "",
  //     fileType: "",
  //     fileName: "",
  //     fileBase64String: "",
  //   };
  // };

  // dependents on file_box -------
  const fileUpload = async (event, lang) => {
    const file = event?.target?.files?.[0];
    if (file?.size > file_sizeLimit) return fileDelete(lang);
    if (!file_supported.includes(file?.name.split(".").at(-1)))
      return fileDelete(lang);

    if (file) {
      // const previewUrl = window.URL.createObjectURL(file);
      if (lang === "CN") {
        event_CN.value = file;
        file_box.value[lang].file.filePath = url_CN;
      } else {
        event_ENG.value = file;
        file_box.value[lang].file.filePath = url_ENG;
      }

      file_box.value[lang].file.fileId = 0;
      file_box.value[lang].file.fileName = file.name;
      file_box.value[lang].file.fileType = file.name.split(".").at(-1);
      file_box.value[lang].file.fileBase64String = await getBase64(
        event.target.files[0]
      );
    } else fileDelete(lang);

    event.target.value = null;
  };

  const fileDelete = (lang) => {
    // Fn_delete(file_box.value[lang].file);
    file_box.value[lang].file = { fileId: 0 };
  };

  // pre check -------
  // CN/ENG, file/cover, upload_standard.lang.type, data_get.value.[`${type}_${lang}`].fileId
  const fileCheckAdd = (lang, type, address, promiseList) => {
    let item = file_box.value[lang][type];

    if (item?.fileId !== 0) return;
    if (item.fileName) {
      const param = {
        ...item,
        ...address[lang][type],
        primaryKey: primaryKey.value,
      };

      promiseList.push(postFileUpload(param));
    }
  };

  const fileCheckEdit = (lang, type, address, promiseList, deleteId = 0) => {
    const item = file_box.value[lang][type];

    if (item?.fileId !== 0) return;
    if (item.fileName) {
      const param = {
        ...item,
        ...address[lang][type],
        primaryKey: primaryKey.value,
      };

      promiseList.push(postFileUpload(param));
    } else {
      const param = {
        ...address[lang][type],
        fileId: [deleteId],
        primaryKey: primaryKey.value,
      };

      promiseList.push(postFileDelete(param));
    }
  };

  // // ---------------------------f
  // // final file post api -------
  // const int_primaryKey = null;
  // const { cloned: primaryKey, sync: intPrimaryKey } = useCloned(int_primaryKey);
  // const postFileUpload = async (param) => {
  //   try {
  //     const res = await apiPostFileUpload(param);
  //   } catch (error) {
  //   }
  // };

  // const postFileDelete = async (param) => {
  //   try {
  //     const res = await apiPostFileDelete(param);
  //   } catch (error) {
  //   }
  // };

  // const putFileUpdate = async (param) => {
  //   try {
  //     const res = await apiPutFileUpdate(param);
  //   } catch (error) {
  //   }
  // };

  // no vee-validate but have error
  const Fn_upload_withErr = async (
    event,
    sizeLimit,
    sizeErrMsg,
    typeSupported,
    typeErrMsg,
    dataStore
  ) => {
    const file = event?.target?.files?.[0];

    if (!file?.name) return Fn_delete_widthErr(dataStore);
    if (file?.size > sizeLimit) {
      dataStore.errMsg = sizeErrMsg;
      return false;
    }

    if (!typeSupported.includes(file?.name.split(".").at(-1))) {
      dataStore.errMsg = typeErrMsg;
      return false;
    }

    const previewUrl = window.URL.createObjectURL(file);
    Fn_delete_widthErr(dataStore);
    dataStore.fileId = 0;
    dataStore.fileName = file.name;
    dataStore.filePath = previewUrl;
    dataStore.fileType = file.name.split(".").at(-1);
    dataStore.fileBase64String = await getBase64(event.target.files[0]);
    dataStore.errMsg = "";
    window.URL.revokeObjectURL(previewUrl);

    return true;
  };

  const Fn_delete_widthErr = (dataStore) => {
    dataStore.fileId = 0;
    dataStore.fileName = "";
    dataStore.filePath = "";
    dataStore.fileType = "";
    dataStore.fileBase64String = "";
    dataStore.errMsg = "";
  };

  return {
    file_box,
    file_dataStandard,
    file_sizeErrMsg,
    file_sizeLimit,
    file_supported,
    file_typeErrMsg,
    file_typeMsg,
    img_sizeErrMsg,
    img_sizeLimit,
    img_supported,
    img_typeErrMsg,
    img_typeMsg,
    // primaryKey,

    intURL,
    dataTrans_getPut,
    fileCheckAdd,
    fileCheckEdit,
    fileDelete,
    fileUpload,
    Fn_delete_widthErr,
    Fn_delete,
    Fn_fileCheck,
    Fn_upload_withErr,
    Fn_upload,
    intFileBox,
    // intPrimaryKey,
    // postFileDelete,
    // postFileUpload,
    // putFileUpdate,
    Fn_fileUpload,
    // Fn_fileDelete,
  };
});
