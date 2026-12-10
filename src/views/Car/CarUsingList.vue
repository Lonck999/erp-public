<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { onBeforeRouteLeave, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { routeInfo } from "@/assets/js/common";
import { useStoreClock } from "@/store/clock";

import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import Pagination from "@/components/Pagination.vue";
import LightBox from "@/components/LightBox.vue";
import SortBtn from "@/components/SortBtn.vue";

import { useStoreDropdowns } from "@/store/dropdowns";
import dayjs from "dayjs";
import { useCarStore } from "@/store/car";

const props = defineProps({
  title: String,
});

const store_dropdown = useStoreDropdowns();
const { dropdown_car } = storeToRefs(store_dropdown);
const { getDropdownCar } = store_dropdown;

const store_car = useCarStore();
const { param_getUsingCar: param_get, data_getUsingCar: data_get } =
  storeToRefs(store_car);
const { getUsingCar, intParamGetUsingCar: intParamGet } = store_car;

const sessionParam = JSON.parse(
  sessionStorage.getItem("paramGet_carUsingList")
);

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  if (sessionParam) {
    param_get.value = sessionParam;
    sessionStorage.removeItem("paramGet_carUsingList");
  }

  await Promise.all([getDropdownCar(), getUsingCar()]);

  countFreeAmount(free_amount.value, amount_list.value);

  document.querySelector("body").classList.remove("loading");
});

onUnmounted(() => {
  data_get.value = {};
  intParamGet();
});

onBeforeRouteLeave((to, from) => {
  const whitelist = ["CarRentView"];
  if (whitelist.includes(to.name)) {
    sessionStorage.setItem(
      "paramGet_carUsingList",
      JSON.stringify(param_get.value)
    );
  } else {
    sessionStorage.removeItem("paramGet_carUsingList");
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

  await getUsingCar();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);

  document.querySelector("body").classList.remove("loading");
};

// ------------
const store = useStoreClock();
const routeLimit = computed(() => {
  return routeInfo.value.find((item) => item.menuName === "CarUsingList");
});

const pageChange = async (goToPage) => {
  document.querySelector("body").classList.add("loading");

  param_get.value.CurrentPage = goToPage;
  await getUsingCar();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageSizeChange = async (pageSize) => {
  document.querySelector("body").classList.add("loading");

  param_get.value.PageSize = pageSize;
  param_get.value.CurrentPage = 1;
  await getUsingCar();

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
  await getUsingCar();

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
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="(showErrorLightBox = false), (message_error = '')"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <div class="tool_box">
      <div class="search_box">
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
      </div>
    </div>

    <div
      class="table_box scroll"
      :class="{ noDataTable: !data_get?.infos?.length }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort tc">
              <span>車牌</span>
            </th>

            <th class="sort tc">
              <span>
                出借時間
                <SortBtn
                  :situation="
                    param_get.IsDesc === false
                      ? '02'
                      : param_get.IsDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'rentStartTime'"
                  :apiSortName="param_get.OrderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>

            <th class="sort tc">
              <span>
                結束時間
                <SortBtn
                  :situation="
                    param_get.IsDesc === false
                      ? '02'
                      : param_get.IsDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'rentEndTime'"
                  :apiSortName="param_get.OrderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>

            <th class="sort tc">
              <span> 歸還時間 </span>
            </th>

            <th class="tc">
              <span> 出借者 </span>
            </th>

            <th class="from_tools">操作</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(item, index) in data_get.infos"
            :key="item.rentCarApplyId"
          >
            <td data-name="車牌" class="tc">{{ item.carNumber }}</td>
            <td data-name="出借時間" class="tc c_focus">
              {{
                item.rentStartTime
                  ? dayjs(item.rentStartTime).format("YYYY/MM/DD HH:mm")
                  : "-"
              }}
            </td>
            <td data-name="結束時間" class="tc">
              {{
                item.rentEndTime
                  ? dayjs(item.rentEndTime).format("YYYY/MM/DD HH:mm")
                  : "-"
              }}
            </td>
            <td data-name="歸還時間" class="tc">
              {{
                item.dropOffTime
                  ? dayjs(item.dropOffTime).format("YYYY/MM/DD HH:mm")
                  : "-"
              }}
            </td>
            <td data-name="出借者" class="tc">
              {{ item.applyName ? item.applyName : "-" }}
            </td>

            <td class="from_tools" :class="`c${amount_list[index]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  v-if="routeLimit?.isRead && item.rentCarApplyId"
                  :to="{
                    name: 'CarRentView',
                    params: {
                      id: item.rentCarApplyId,
                    },
                  }"
                  class="td_green"
                  :class="{ disabled: !item.rentCarApplyId }"
                >
                  <ShowSvg name="detail" />
                  檢視
                </router-link>

                <p v-else />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!data_get?.infos?.length" class="noDataText"></div>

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
