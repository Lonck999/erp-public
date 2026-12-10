<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { onBeforeRouteLeave, useRouter } from "vue-router";
import { storeToRefs } from "pinia";

import { useStoreClock } from "@/store/clock";
import { useCarRentStore } from "@/store/rent/rent_car";

import { routeInfo, resetEvent } from "@/assets/js/common";

import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import Pagination from "@/components/Pagination.vue";
import LightBox from "@/components/LightBox.vue";
import SortBtn from "@/components/SortBtn.vue";

import { useField } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { useStoreDropdowns } from "@/store/dropdowns";
import dayjs from "dayjs";

const props = defineProps({
  title: String,
});

const store_dropdown = useStoreDropdowns();
const { dropdown_car } = storeToRefs(store_dropdown);
const { getDropdownCar } = store_dropdown;

const store_rentCar = useCarRentStore();
const { param_get, data_get, param_deleteRent } = storeToRefs(store_rentCar);
const {
  cancelCarDrop,
  cancelCarRent,
  deleteCarRent,
  getCarRentList,
  intParamDeleteRent,
  intParamGet,
} = store_rentCar;

const date_start = ref(null);
const date_dropOff = ref(null);
const sessionParam = JSON.parse(sessionStorage.getItem("paramGet_carRentList"));
const erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  if (sessionParam) {
    param_get.value = sessionParam;
    sessionStorage.removeItem("paramGet_carRentList");
    dataTrans();
  }

  await Promise.all([getDropdownCar(), getCarRentList()]);
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

function dataTrans() {
  if (param_get.value.RentOffDate) {
    date_start.value = dayjs(param_get.value.RentOffDate).format("YYYY/MM/DD");
  }

  if (param_get.value.DropOffDate) {
    date_dropOff.value = dayjs(param_get.value.DropOffDate).format(
      "YYYY/MM/DD"
    );
  }
}

onUnmounted(() => {
  data_get.value = {};
  intParamGet();
});

onBeforeRouteLeave((to, from) => {
  const whitelist = ["CarRentView", "CarRentAdd", "CarRentDrop", "CarRentList"];
  if (whitelist.includes(to.name)) {
    sessionStorage.setItem(
      "paramGet_carRentList",
      JSON.stringify(param_get.value)
    );
  } else {
    sessionStorage.removeItem("paramGet_carRentList");
  }
});

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

const refresh = async () => {
  document.querySelector("body").classList.add("loading");

  await getCarRentList();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);

  document.querySelector("body").classList.remove("loading");
};

const rentDateChange = () => {
  if (date_start.value && date_dropOff.value) {
    if (date_start.value > date_dropOff.value) {
      date_dropOff.value = null;
    }
  }

  if (date_start.value) {
    param_get.value.RentOffDate = date_start.value;
  } else {
    param_get.value.RentOffDate = "";
  }

  if (date_dropOff.value) {
    param_get.value.DropOffDate = date_dropOff.value;
  } else {
    param_get.value.DropOffDate = "";
  }

  param_get.value.CurrentPage = 1;
  refresh();
};

// ------------
const store = useStoreClock();
const routeLimit = computed(() => {
  return routeInfo.value.find((item) => item.menuName === "CarRentList");
});

const format = (date) => {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${year}/${month}/${day}`;
};

const pageChange = async (goToPage) => {
  document.querySelector("body").classList.add("loading");

  param_get.value.CurrentPage = goToPage;
  await getCarRentList();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageSizeChange = async (pageSize) => {
  document.querySelector("body").classList.add("loading");

  param_get.value.PageSize = pageSize;
  param_get.value.CurrentPage = 1;
  await getCarRentList();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// -------
const id_delete = ref();
const type_delete = ref("");
const showLightbox_delete = ref(false);

// vee validate -------
const {
  value: vee_value,
  errorMessage,
  validate,
  resetField,
} = useField("vee_test", Yup.string().required("此為必填欄位"));

const deleteClick = (id, type) => {
  id_delete.value = id;
  type_delete.value = type;
  showLightbox_delete.value = true;
};

const deleteConfirm = async () => {
  try {
    document.querySelector("body").classList.add("loading");

    let res;
    if (type_delete.value === "rentCancel") {
      res = await cancelCarRent(id_delete.value);
    } else if (type_delete.value === "rentDelete") {
      await validate();
      if (errorMessage.value) {
        document.querySelector("body").classList.remove("loading");
        return;
      }

      param_deleteRent.value.rentCarApplyId = id_delete.value;
      param_deleteRent.value.cancelRemark = vee_value.value;

      res = await deleteCarRent();
    } else if (type_delete.value === "dropCancel") {
      res = await cancelCarDrop(id_delete.value);
    }

    if (!res.data.status) {
      message_error.value = res.data.errorMessage;

      showLightbox_delete.value = false;
      showErrorLightBox.value = true;
      document.querySelector("body").classList.remove("loading");
      return;
    }

    await getCarRentList();
    amount_list.value = [];
    countFreeAmount(free_amount.value, amount_list.value);

    document.querySelector("body").classList.remove("loading");
    showLightbox_delete.value = false;
  } catch (error) {

  }
};

const rejectClick = (id) => {
  decision.value = "reject";

  if (Array.isArray(id)) {
    id.forEach((item) =>
      param_postReject.value.rentWorkflowItemDetailIds.push(item)
    );
  } else {
    param_postReject.value.rentWorkflowItemDetailIds = [id];
  }

  lightBoxSwitch.value = true;
};

const rejectConfirm = async () => {
  // reject remark validate ---
  await validate();
  if (errorMessage.value) return;
  param_postReject.value.rejectRemark = vee_value.value;

  // reject api fetching ---
  document.querySelector("body").classList.add("loading");

  const { data } = await postRentReject();
  intParamPostReject();

  if (data.status) {
  } else {
    message_error.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  resetField();
  lightBoxSwitch.value = false;
  checkAllVal.value = false;
  pageRender();
};

const deleteClose = () => {
  showLightbox_delete.value = false;
  // lightBoxSwitch.value = false;
  resetField();
};

const sortEvent = async (sortName) => {
  document.querySelector("body").classList.add("loading");

  if (param_get.value.OrderBy === sortName) {
    if (param_get.value.IsDesc) {
      param_get.value.IsDesc = false;
      param_get.value.OrderBy = "";
    } else {
      param_get.value.IsDesc = true;
    }
  } else {
    param_get.value.OrderBy = sortName;
    param_get.value.IsDesc = false;
  }
  await getCarRentList();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const handleDisableBtn = (type, item) => {
  switch (type) {
    case "檢視":
      return routeLimit.value?.isRead;

    case "取消借車":
      return routeLimit.value?.isDelete &&
        item.rentStatusName === "申請中"; //借車狀態必須為"申請中"

    case "借車註銷":
      return routeLimit.value?.isDelete &&
        // item.rentStatusName === "同意" && //借車狀態為同意
        // item.driverEmployeeId === null && //還沒有人開這台車
        // (item.cancelStatus
        // Name === "駁回" || !item.cancelStatusName) && //被駁回可以再重新註銷
        // !item.dropOffStatusName && //不能有還車狀態
        erpUserInfo.employeeId === item.applyEmployeeId && //必須是申請人
        item.canCancelRentCar; // 可以註銷借車

    case "還車申請":
      return routeLimit.value?.isUpdate &&
        item.rentStatusName === "同意" && //借車狀態為同意
        item.cancelStatusName !== "同意" && //註銷狀態不能是同意
        (item.dropOffStatusName === "駁回" || !item.dropOffStatusName) && //被駁回可以再重新還車
        erpUserInfo.employeeId === item.driverEmployeeId && //必須是當前駕駛人
        dayjs(item.rentStartTime).isBefore(dayjs()); //借車時間開始之後才能還車

    case "取消還車":
      return routeLimit.value?.isDelete &&
        item.dropOffStatusName === "申請中" && //還車狀態必須為"申請中"
        erpUserInfo.employeeId === item.driverEmployeeId; //必須是當前駕駛人

    case "註銷檢視":
      return routeLimit.value?.isRead &&
        item.cancelStatusName && //註銷狀態必須有值
        item.cancelStatusName !== "駁回"; //註銷狀態不能是駁回
  }
}
// ------
const showErrorLightBox = ref(false);
const message_error = ref("");

// -------
const option_rentApplyStatus = [
  { value: "01", name: "申請中" },
  { value: "02", name: "同意" },
  { value: "03", name: "駁回" },
];

// 取消延長借車
const handleDelRentCarApplyExtend = async (id) => {
  document.querySelector("body").classList.add("loading");
  await store_rentCar.delRentCarApplyExtend(id);
  await getCarRentList();
  document.querySelector("body").classList.remove("loading");
}
</script>

<template>
  <div class="content_box">
    <UserInformation />

    <p class="out_title">{{ title }}</p>

    <LightBox :lightBoxSwitch="showErrorLightBox" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ message_error }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn deep l_size long_size"
          @click="(showErrorLightBox = false), (message_error = '')">
          關閉
        </a>
      </div>
    </LightBox>

    <LightBox :lightBoxSwitch="showLightbox_delete" :small="true">
      <div v-if="type_delete !== 'rentDelete'" class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要取消申請?
      </div>

      <div v-else class="light_remind_text normal">
        <p><img src="@/assets/img/icon/warning.svg" /></p>
        <div class="light_box_title">註銷申請</div>

        <div class="textarea_box full" :class="{ type_red: errorMessage }">
          <label>
            <textarea name="overtimeRemark" cols="30" rows="10" v-model="vee_value" maxlength="200" />

            <b class="title">註銷理由</b>
            <span class="textCount"> {{ vee_value?.length ?? 0 }} / 200</span>

            <span class="remind_text" v-show="errorMessage">
              {{ errorMessage }}
            </span>
          </label>
        </div>
      </div>

      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="deleteConfirm()">是</button>
        <button class="btn gray l_size" @click="deleteClose()">否</button>
      </div>
    </LightBox>

    <!-- <LightBox :lightBoxSwitch="true" class="small">
      <div class="light_remind_text normal">
        <p><img src="@/assets/img/icon/warning.svg" /></p>
        <div class="light_box_title">簽核駁回</div>

        <div class="textarea_box full" :class="{ type_red: errorMessage }">
          <label>
            <textarea
              name="overtimeRemark"
              cols="30"
              rows="10"
              v-model="vee_value"
              maxlength="200"
            />

            <b class="title">駁回理由</b>
            <span class="textCount"> {{ vee_value?.length ?? 0 }} / 200</span>

            <span class="remind_text" v-show="errorMessage">
              {{ errorMessage }}
            </span>
          </label>
        </div>
      </div>
      <div class="btn_box jcc">
        <button class="btn pink l_size" @click="rejectConfirm()">駁回</button>
        <button class="btn gray l_size" @click="rejectClose()">取消</button>
      </div>
    </LightBox> -->

    <div class="tool_box">
      <div class="search_box">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: date_start }" week-start="0" locale="zh-TW"
              hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true" :enableTimePicker="false"
              :format="format" :maxDate="date_dropOff" v-model="date_start" @update:model-value="rentDateChange()">
              <template #input-icon>
                <ShowSvg name="date"></ShowSvg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: date_start }">出借時間</b>
          </label>
        </div>

        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: date_dropOff }" week-start="0" locale="zh-TW"
              hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true" :enableTimePicker="false"
              :format="format" :minDate="date_start" v-model="date_dropOff" @update:model-value="rentDateChange()">
              <template #input-icon>
                <ShowSvg name="date"></ShowSvg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: date_dropOff }">歸還時間</b>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select v-model="param_get.CarId" required @change="refresh()">
              <option :value="null">全部</option>

              <template v-for="option in dropdown_car" :key="option.value">
                <option :value="option.value">{{ option.text }}</option>
              </template>
            </select>
            <b class="title">車牌</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select v-model="param_get.RentApplyStatus" required @change="refresh()">
              <option :value="null">全部</option>
              <template v-for="option in option_rentApplyStatus" :key="option.value">
                <option :value="option.value">{{ option.name }}</option>
              </template>
            </select>
            <b class="title">借車狀態</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select v-model="param_get.DropOffStatus" required @change="refresh()">
              <option :value="null">全部</option>
              <template v-for="option in option_rentApplyStatus" :key="option.value">
                <option :value="option.value">{{ option.name }}</option>
              </template>
            </select>
            <b class="title">還車狀態</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
      </div>

      <div class="btn_box listUse">
        <router-link v-if="routeLimit.isCreate" :to="{ name: 'CarRentAdd' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
        <router-link :to="{
          name: 'CarRentList',
        }" class="btn gray">
          <img src="@/assets/img/icon/turn-back.svg" />
          返回
        </router-link>
      </div>
    </div>

    <div class="table_box scroll" :class="{ noDataTable: !data_get?.infos?.length }">
      <table>
        <thead>
          <tr>
            <th class="sort tc w_100">
              <span>車牌</span>
            </th>

            <th class="sort w_150 tc">
              <span>
                出借時間
                <SortBtn :situation="param_get.IsDesc === false
                  ? '02'
                  : param_get.IsDesc === true
                    ? '01'
                    : '00'
                  " :sortName="'rentStartTime'" :apiSortName="param_get.OrderBy" @sortEvent="sortEvent"></SortBtn>
              </span>
            </th>

            <th class="sort w_150 tc">
              <span>
                結束時間
                <SortBtn :situation="param_get.IsDesc === false
                  ? '02'
                  : param_get.IsDesc === true
                    ? '01'
                    : '00'
                  " :sortName="'rentEndTime'" :apiSortName="param_get.OrderBy" @sortEvent="sortEvent"></SortBtn>
              </span>
            </th>

            <th class="sort w_150 tc">
              <span>
                歸還時間
                <SortBtn :situation="param_get.IsDesc === false
                  ? '02'
                  : param_get.IsDesc === true
                    ? '01'
                    : '00'
                  " :sortName="'dropOffTime'" :apiSortName="param_get.OrderBy" @sortEvent="sortEvent"></SortBtn>
              </span>
            </th>

            <th class="min_w_200">
              <span> 申請說明 </span>
            </th>

            <th class="tc min_w_120">
              <span>
                借車狀態
                <SortBtn :situation="param_get.IsDesc === false
                  ? '02'
                  : param_get.IsDesc === true
                    ? '01'
                    : '00'
                  " :sortName="'rentStatusName'" :apiSortName="param_get.OrderBy" @sortEvent="sortEvent"></SortBtn>
              </span>
            </th>

            <th class="tc min_w_120">
              <span>
                還車狀態
                <SortBtn :situation="param_get.IsDesc === false
                  ? '02'
                  : param_get.IsDesc === true
                    ? '01'
                    : '00'
                  " :sortName="'dropOffStatusName'" :apiSortName="param_get.OrderBy" @sortEvent="sortEvent"></SortBtn>
              </span>
            </th>

            <th class="from_tools">操作</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(item, index) in data_get.infos" :key="item.rentCarApplyId">
            <td data-name="車牌" class="tc">{{ item.carNumber }}</td>
            <td data-name="出借時間" class="tc c_focus">
              {{ dayjs(item.rentStartTime).format("YYYY/MM/DD HH:mm") }}
            </td>
            <td data-name="結束時間" class="tc">
              {{
                !item.rentCarApplyExtend ?
                  dayjs(item.rentEndTime).format("YYYY/MM/DD HH:mm") :
                  dayjs(item.rentCarApplyExtend.extendRentEndTime).format("YYYY/MM/DD HH:mm")
              }}
            </td>
            <td data-name="歸還時間" class="tc">
              {{
                item.dropOffTime
                  ? dayjs(item.dropOffTime).format("YYYY/MM/DD HH:mm")
                  : "-"
              }}
            </td>
            <td data-name="申請說明">{{ item.applyRemark }}</td>

            <td data-name="借車狀態" class="tc">
              <p :class="{
                c_main: item.rentStatusName === '同意',
                c_out: item.rentStatusName === '駁回',
              }">
                {{ item.rentStatusName }}
              </p>
            </td>
            <td data-name="還車狀態" class="tc">
              <p :class="{
                c_main: item.dropOffStatusName === '同意',
                c_out: item.dropOffStatusName === '駁回',
              }">
                {{ item.dropOffStatusName ? item.dropOffStatusName : "-" }}
              </p>
            </td>

            <td class="from_tools" :class="`c${amount_list[index]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link v-if="handleDisableBtn('檢視', item)" :to="{
                  name: 'CarRentView',
                  params: {
                    id: item.rentCarApplyId,
                  },
                }" class="td_green">
                  <ShowSvg name="detail" />
                  檢視
                </router-link>

                <!-- 如果有申請延長借車則顯示取消延長 -->
                <template
                  v-if="!item.rentCarApplyExtend || (item.rentCarApplyExtend && item.rentCarApplyExtend.isApprove)">
                  <router-link v-if="handleDisableBtn('還車申請', item)" :to="{
                    name: 'CarRentDrop',
                    params: {
                      id: item.rentCarApplyId,
                    },
                  }" class="td_green">
                    <ShowSvg name="car" />
                    還車申請
                  </router-link>
                </template>

                <!-- <template v-else-if="item.rentCarApplyExtend && item.rentCarApplyExtend.isApprove">
                  <router-link v-if="handleDisableBtn('還車申請', item)" :to="{
                    name: 'CarRentDrop',
                    params: {
                      id: item.rentCarApplyId,
                    },
                  }" class="td_green">
                    <ShowSvg name="car" />
                    還車申請
                  </router-link>
                </template> -->

                <template v-else>
                  <a href="javascript:;" type="button" class="td_red"
                    @click="handleDelRentCarApplyExtend(item.rentCarApplyExtend.rentCarApplyExtendId)">
                    <ShowSvg name="cancel" />
                    取消延長
                  </a>
                </template>


                <a v-if="handleDisableBtn('取消借車', item)" href="javascript:;" class="td_red"
                  @click="deleteClick(item.rentCarApplyId, 'rentCancel')">
                  <ShowSvg name="remove" />
                  取消借車
                </a>
                <a v-if="handleDisableBtn('取消還車', item)" href="javascript:;" class="td_red"
                  @click="deleteClick(item.dropOffCarApplyId, 'dropCancel')">
                  <ShowSvg name="remove" />
                  取消還車
                </a>
                <a v-if="handleDisableBtn('借車註銷', item)" href="javascript:;" class="td_red"
                  @click="deleteClick(item.rentCarApplyId, 'rentDelete')">
                  <ShowSvg name="cancel" />
                  借車註銷
                </a>

                <router-link v-if="handleDisableBtn('註銷檢視', item)" :to="{
                  name: 'CarRentView_Cancel',
                  params: {
                    id_rent: item.rentCarApplyId,
                    id_cancel: item.cancelRentCarApplyId,
                  },
                }" class="td_green">
                  <ShowSvg name="detail" />
                  註銷檢視
                </router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!data_get?.infos?.length" class="noDataText"></div>

    <Pagination v-if="data_get.totalCount > 0" :currentPage="param_get.CurrentPage" :pageSize="param_get.PageSize"
      :totalCount="data_get.totalCount" @pageChange="pageChange" @pageSizeChange="pageSizeChange" />
  </div>
</template>
