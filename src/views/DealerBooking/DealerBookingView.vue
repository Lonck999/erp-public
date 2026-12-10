<script setup>
import { useRoute, useRouter } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import { useStoreDealerBooking } from "@/store/dealerBooking";
import { useStoreDropdowns } from "@/store/dropdowns";
import { dateFactory } from "@/assets/js/common";
import { ref, onMounted, onUnmounted } from "vue";
import LightBox from "@/components/LightBox.vue";

const props = defineProps({
  title: {
    type: String,
  },
});

const route = useRoute();
const router = useRouter();
const store = useStoreDealerBooking();
const storeDropdowns = useStoreDropdowns();
const remindLightBoxSwitch = ref(false);

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["DealerBookingList", "DealerBookingView"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    sessionStorage.removeItem("storeData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
});

const render = async () => {
  document.querySelector("body").classList.add("loading");
  store.$reset();
  storeDropdowns.$reset();

  store.getSingleDealerBookingParam.dealerBookingId = parseInt(
    route.params.dealerBookingId
  );
  storeDropdowns.dropdownDealerProgressesParam.companyId = 5;
  store.getDealerBookingExtensionParam.DealerBookingId = parseInt(
    route.params.dealerBookingId
  );

  await Promise.all([
    store.actionGetSingleDealerBookingAsync(),
    store.actionGetDealerBookingExtensionAsync(),
    storeDropdowns.actionGetDropdownDealerProgressesAsync(),
  ]);

  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }

  if (
    store.resultSinglDealerBookingData?.info?.companyProduct?.companyProductName
  ) {
    await storeDropdowns.actionDropdownCompanyProductTypesAsync(
      store.resultSinglDealerBookingData.info.companyProduct.companyProductId
    );
  }

  if (store.resultSinglDealerBookingData.info.filePath) {
    const isImgJudge = ["jpg", "jpeg", "png"];
    const fileExtension = store.resultSinglDealerBookingData.info.fileName
      .split(".")
      .at(-1);
    files.value[0].fileName = store.resultSinglDealerBookingData.info.fileName;
    files.value[0].fileString =
      store.resultSinglDealerBookingData.info.filePath;

    updateData.value.team[0] = {
      fileTypeStop: false,
      fileSizeStop: false,
      isImg: isImgJudge.includes(fileExtension),
      isPdf: fileExtension === "pdf",
      fileUrl: store.resultSinglDealerBookingData.info.filePath,
    };
  }

  document.querySelector("body").classList.remove("loading");
};

onMounted(async () => {
  await render();
});

const files = ref([
  {
    fileName: "",
    fileString: "",
  },
]);

const updateData = ref({
  team: [
    {
      fileTypeStop: false,
      fileSizeStop: false,
      isImg: false,
      isPdf: false,
      fileUrl: "",
    },
  ],
  eventTarget: null,
  updateEvent: async (event, id) => {
    const fileLimit = ["jpg", "jpeg", "png", "ppt", "pptx", "ppsx", "pdf"];
    const isImgJudge = ["jpg", "jpeg", "png"];
    const file = event.target?.files[0];
    const fileType = file?.name.split(".")[file?.name.split(".").length - 1];
    const fileSize = file?.size;

    updateData.value.team[id].fileSizeStop = fileSize > 1024 * 1024 * 10;
    updateData.value.team[id].fileTypeStop = !fileLimit.includes(
      file?.name.split(".")[file?.name.split(".").length - 1]
    );

    if (
      fileLimit.includes(
        file?.name.split(".")[file?.name.split(".").length - 1]
      ) &&
      fileSize < 1024 * 1024 * 10
    ) {
      files.value[id].fileString = await getBase64(file);
      files.value[id].fileName = file?.name;
      updateData.value.team[id].isImg = isImgJudge.includes(
        file?.name.split(".")[file?.name.split(".").length - 1]
      );
      updateData.value.team[id].isPdf =
        file?.name.split(".")[file?.name.split(".").length - 1] === "pdf";
      updateData.value.team[id].fileUrl = window.URL.createObjectURL(file);
      event.target.value = "";
      updateData.value.team[id].fileDis = false;
    }
  },
  removeData: (id) => {
    if (id === 0) {
      files.value[0] = {
        fileName: "",
        fileString: "",
      };

      updateData.value.team[0] = {
        fileTypeStop: false,
        fileSizeStop: false,
        isImg: false,
        isPdf: false,
        fileUrl: "",
      };
    } else {
      updateData.value.team.splice(id, 1);
      files.value.splice(id, 1);
    }
  },
  addFilesArea: () => {
    files.value.push({
      fileName: "",
      fileString: "",
    });
    updateData.value.team.push({
      fileTypeStop: false,
      fileSizeStop: false,
      isImg: false,
      isPdf: false,
      fileUrl: "",
    });
  },
  showImgEvent: (url) => {
    const iframe = window.open();
    iframe.document.open();
    iframe.document.write(
      `<iframe src="${url}" width="100%" height="100%" style="border:none;"></iframe>`
    );
    iframe.document.close();
  },
});
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <div class="content_main">
      <div class="label_form">
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultSinglDealerBookingData?.info?.clientGuiNumber"
            />
            <b class="title">客戶統編</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultSinglDealerBookingData?.info?.bookingDate
                  ? dateFactory.dateFormatWithZero(
                      new Date(
                        store.resultSinglDealerBookingData?.info?.bookingDate
                      )
                    )
                  : ''
              "
            />
            <b class="title">提名日期</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultSinglDealerBookingData?.info?.clientName"
            />
            <b class="title">客戶名稱</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultSinglDealerBookingData?.info?.clientContactPerson
              "
            />
            <b class="title">接洽人姓名</b>
          </label>
        </div>
        <div class="address_box">
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="
                  store.resultSinglDealerBookingData?.info?.clientCityName
                "
              />
              <b class="title">縣市</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="store.resultSinglDealerBookingData?.info?.clienTownName"
              />
              <b class="title">鄉鎮</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultSinglDealerBookingData?.info?.clientAddress"
            />
            <b class="title">公司地址</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultSinglDealerBookingData?.info?.clientPhone"
            />
            <b class="title">客戶電話</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                storeDropdowns?.resultDropdownDealerProgresses?.infos.find(
                  (item) =>
                    item.value ===
                    store.resultSinglDealerBookingData?.info?.dealerProgressId
                )?.text
              "
            />
            <b class="title">進度</b>
          </label>
        </div>
        <div class="text_box full">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultSinglDealerBookingData?.info?.salesman"
            />
            <b class="title">負責業務</b>
          </label>
        </div>
        <div
          class="box full"
          v-if="store.resultSinglDealerBookingData?.info?.filePath"
        >
          <div class="file_area">
            <div class="file_out">
              <div
                class="file_box"
                :class="{
                  warnStyle:
                    updateData.team[0].fileTypeStop ||
                    updateData.team[0].fileSizeStop ||
                    updateData.team[0].fileDis,
                }"
              >
                <div class="file_main disabledShow">
                  <p class="name">上傳簡報或照片</p>
                  <div>
                    <label>
                      <input
                        required
                        name="file"
                        type="file"
                        accept=".jpg,.jpeg,.png,.ppt,.pptx,.ppsx,.pdf"
                      />
                      <template v-if="!files[0].fileString"
                        >請選擇檔案</template
                      >
                      <template v-if="updateData.team[0].isImg">
                        <a
                          @click="updateData.showImgEvent(files[0].fileString)"
                          href="javascript:;"
                          target="_blank"
                          class="useImg"
                          v-if="files[0].fileString"
                        >
                          <img :src="files[0].fileString" />
                        </a>
                      </template>
                      <template v-if="updateData.team[0].isPdf">
                        <a
                          :href="updateData.team[0].fileUrl"
                          target="_blank"
                          class="usePdf"
                          v-if="
                            files[0].fileString && !updateData.team[0].isImg
                          "
                        >
                          <img src="@/assets/img/icon/ic_pdf.svg" />
                          {{ files[0].fileName }}
                        </a>
                      </template>
                      <template v-else>
                        <a
                          :href="updateData.team[0].fileUrl"
                          target="_blank"
                          class="usePdf"
                          download
                          v-if="
                            files[0].fileString && !updateData.team[0].isImg
                          "
                        >
                          <img src="@/assets/img/icon/ic_pdf.svg" />
                          {{ files[0].fileName }}
                        </a>
                      </template>
                    </label>
                  </div>
                </div>
              </div>
              <p class="warnText">
                <template v-if="updateData.team[0].fileTypeStop"
                  >檔案格式只接受jpg, jpeg, png, ppt, pptx, ppsx, pdf</template
                >
                <template v-if="updateData.team[0].fileSizeStop"
                  >檔案需小於 10MB</template
                >
                <template v-if="updateData.team[0].fileDis"
                  >請上傳檔案</template
                >
              </p>
              <p class="remindText">
                檔案大小限制 10MB。<br />僅可上傳jpg, jpeg, png, ppt, pptx,
                ppsx, pdf。
              </p>
            </div>
          </div>
        </div>
        <div
          class="textarea_box fullup"
          v-if="
            store.resultSinglDealerBookingData?.info?.bookingType === '已刪除'
          "
        >
          <label class="disabledShow">
            <textarea
              cols="30"
              rows="10"
              maxlength="100"
              :value="store.resultSinglDealerBookingData?.info?.removeRemark"
            />
            <b class="title">刪除原因</b>
          </label>
        </div>
        <div class="text_box" v-if="store.resultSinglDealerBookingData?.info?.companyProduct">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultSinglDealerBookingData?.info?.companyProduct
                  ?.companyProductName
              "
            />
            <b class="title">產品名稱</b>
          </label>
        </div>
        <div
          class="check_box my_auto wrap"
          v-if="
            store.resultSinglDealerBookingData?.info?.companyProduct &&
            storeDropdowns.resultDropdownCompanyProductTypes
          "
        >
          <template v-for="(item,id) in storeDropdowns.resultDropdownCompanyProductTypes" :key="id">
            <label class="check_main disabled">
              <input
                type="checkbox"
                :checked="store.resultSinglDealerBookingData?.info?.companyProduct.companyProductTypes.find((data)=> data.companyProductTypeId === item.value)"
              />
              <b></b>
              <span>{{ item?.text }}</span>
            </label>
          </template>
        </div>
      </div>
    </div>
    <p
      class="out_title"
      v-if="store.resultDealerBookingExtensionData?.infos?.length > 0"
    >
      展延紀錄
    </p>
    <div
      class="flow_table_box extension"
      v-if="store.resultDealerBookingExtensionData?.infos?.length > 0"
    >
      <table>
        <thead>
          <tr>
            <th class="status"></th>
            <th class="nowrap">展延起迄日</th>
            <th class="nowrap">展延理由</th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(data, id) in store.resultDealerBookingExtensionData?.infos"
            :key="id"
          >
            <tr>
              <td class="status">
                <b></b>
              </td>
              <td>
                {{
                  data?.bookingDate
                    ? dateFactory.dateFormatWithZero(new Date(data?.beginDate))
                    : ""
                }}
                ~
                {{
                  data?.closeDate
                    ? dateFactory.dateFormatWithZero(new Date(data?.closeDate))
                    : ""
                }}
              </td>
              <td>{{ data?.extensionRemark }}</td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <div class="btn_box jcc one">
      <router-link
        :to="{
          name: 'DealerBookingList',
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>
