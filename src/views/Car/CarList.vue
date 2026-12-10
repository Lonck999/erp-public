<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";

import { useCarStore } from "@/store/car";
import { useStoreDropdowns } from "@/store/dropdowns";

import { routeInfo } from "@/assets/js/common";

import LightBox from "@/components/LightBox.vue";
import Pagination from "@/components/Pagination.vue";
import Svg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import SortBtn from "@/components/SortBtn.vue";

const props = defineProps({
  title: String,
});

const router = useRouter();
const routeLimit = computed(() => {
  return routeInfo.value.find((item) => item.menuName === "CarList");
});

const store_dropdown = useStoreDropdowns();
const { dropdown_carType } = storeToRefs(store_dropdown);
const { getDropdownCarType } = store_dropdown;

const store_car = useCarStore();
const { param_get, data_get } = storeToRefs(store_car);
const { getCarType, toggleCarStatus } = store_car;

const sessionParam = JSON.parse(sessionStorage.getItem("param_get"));

onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  if (sessionParam) store_car.param_get = sessionParam;
  await Promise.all([getCarType(), getDropdownCarType()]);
  countFreeAmount(free_amount.value, amount_list.value);

  document.querySelector("body").classList.remove("loading");
});

onUnmounted(async () => {
  const whitelist = ["CarAdd", "CarEdit"];

  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    sessionStorage.removeItem("param_get");
  } else {
    sessionStorage.setItem("param_get", JSON.stringify(param_get.value));
  }

  data_get.value = {};
});

const refresh = async () => {
  document.querySelector("body").classList.add("loading");
  await getCarType();
  document.querySelector("body").classList.remove("loading");
};

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

const pageChange = async (goToPage) => {
  document.querySelector("body").classList.add("loading");

  param_get.value.CurrentPage = goToPage;
  await getCarType();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageSizeChange = async (pageSize) => {
  document.querySelector("body").classList.add("loading");

  param_get.value.PageSize = pageSize;
  param_get.value.CurrentPage = 1;
  await getCarType();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// -------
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

  refresh();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// ------
const showErrorLightBox = ref(false);
const message_error = ref("");
</script>

<template>
  <div class="content_box">
    <LightBox :lightBoxSwitch="showErrorLightBox" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ message_error }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="(showErrorLightBox = false), (message_error = '')"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <UserInformation />

    <p class="out_title">{{ title }}</p>

    <div class="tool_box">
      <div class="search_box">
        <div class="select_box mobile_50">
          <label class="select_main">
            <select v-model="param_get.CarType" required @change="refresh()">
              <option :value="null">全部</option>
              <template v-for="option in dropdown_carType" :key="option.value">
                <option :value="option.value">{{ option.text }}</option>
              </template>
            </select>
            <b class="title">車牌</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
      </div>

      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{ name: 'CarAdd' }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>

    <div
      class="table_box scroll"
      :class="{ noDataTable: !data_get.infos?.length }"
    >
      <table>
        <thead>
          <tr>
            <th class="tc">
              <span>車牌</span>
            </th>
            <th class="tc">
              <span>車種 </span>
            </th>
            <th class="tc">
              <span>初始公里數</span>
            </th>
            <th class="sort">
              <span>
                狀態
                <SortBtn
                  :situation="
                    param_get.IsDesc === false
                      ? '02'
                      : param_get.IsDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'status'"
                  :apiSortName="param_get.OrderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(item, index) in data_get.infos" :key="item.carId">
            <td data-name="車牌" class="tc">{{ item.carNumber }}</td>
            <td data-name="車種" class="tc">{{ item.carType }}</td>
            <td data-name="初始公里數" class="tc">{{ item.initDrive }}</td>
            <td data-name="狀態">
              <label
                class="switch_type"
                :class="{ disabled: !routeLimit.isDelete }"
              >
                <input
                  type="checkbox"
                  v-model="item.status"
                  @change="toggleCarStatus(item.carId)"
                />
                <b><span></span></b>
              </label>
            </td>

            <td class="from_tools" :class="`c${amount_list[index]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <Router-link
                  v-if="routeLimit.isUpdate"
                  :to="{
                    name: 'CarEdit',
                    params: { id: item.carId },
                  }"
                  class="td_brown"
                >
                  <Svg name="edit"></Svg>
                  編輯
                </Router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-if="!data_get.infos?.length" class="noDataText" />

    <Pagination
      v-if="data_get.totalCount > 0"
      :currentPage="param_get.CurrentPage"
      :pageSize="param_get.PageSize"
      :totalCount="data_get.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
