<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="closeLightBox(true)">
          是
        </button>
        <button class="btn gray l_size" @click="closeLightBox(false)">
          否
        </button>
      </div>
    </LightBox>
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
    <div class="tool_box">
      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{ name: 'CompanyAdd' }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>
    <div class="table_box scroll">
      <table>
        <thead>
          <tr>
            <th class="sort">
              <span>
                代碼
                <SortBtn
                  :situation="
                    store.companyParam.isDesc === false
                      ? '02'
                      : store.companyParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'companyCode'"
                  :apiSortName="store.companyParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                公司名稱
                <SortBtn
                  :situation="
                    store.companyParam.isDesc === false
                      ? '02'
                      : store.companyParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'companyName'"
                  :apiSortName="store.companyParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort tc">
              <span>
                統編
                <SortBtn
                  :situation="
                    store.companyParam.isDesc === false
                      ? '02'
                      : store.companyParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'guiNumber'"
                  :apiSortName="store.companyParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                地址
                <SortBtn
                  :situation="
                    store.companyParam.isDesc === false
                      ? '02'
                      : store.companyParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'companyAddress'"
                  :apiSortName="store.companyParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort tc">
              <span>
                電話
                <SortBtn
                  :situation="
                    store.companyParam.isDesc === false
                      ? '02'
                      : store.companyParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'companyPhone'"
                  :apiSortName="store.companyParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="from_tools">
              <span> 操作 </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(data, index) in store.getResultCompanyBox.infos"
            :key="data.companyId"
          >
            <td data-name="代碼">{{ data.companyCode }}</td>
            <td data-name="公司名稱">{{ data.companyName }}</td>
            <td data-name="統編" class="nowrap tc">{{ data.guiNumber }}</td>
            <td data-name="地址">
              {{
                data.companyAddressCityName +
                data.companyAddressTownName +
                data.companyAddress
              }}
            </td>
            <td data-name="電話" class="nowrap tc">{{ data.companyPhone }}</td>
            <td class="from_tools" :class="`c${amount_list[index]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'CompanyView',
                    params: { companyCode: data.companyId },
                  }"
                  class="td_green"
                >
                  <Svg name="detail"></Svg>
                  檢視
                </router-link>
                <router-link
                  v-if="routeLimit.isUpdate"
                  :to="{
                    name: 'CompanyEdit',
                    params: { companyCode: data.companyId },
                  }"
                  class="td_brown"
                >
                  <Svg name="edit"></Svg>
                  編輯
                </router-link>
                <a
                  v-if="routeLimit.isDelete"
                  href="javascript:;"
                  class="td_red"
                  @click="delLightBox(data.companyId)"
                >
                  <Svg name="remove"></Svg>
                  刪除
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Pagination
      v-if="store.resultCompanyBox.totalCount > 0"
      :currentPage="store.companyParam.currentPage"
      :pageSize="store.companyParam.pageSize"
      :totalCount="store.resultCompanyBox.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<script>
import { ref, onMounted, watch, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Pagination from "@/components/Pagination.vue";
import Svg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreCompany } from "@/store/company";
import { computed } from "@vue/reactivity";
import { routeInfo, resetEvent } from "@/assets/js/common";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import SortBtn from "@/components/SortBtn.vue";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Pagination, Svg, LightBox, SortBtn },
  setup() {
    // route limit
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "CompanyList")
    );

    const store = useStoreCompany();
    const router = useRouter();
    const remindLightBoxSwitch = ref(false);
    const companyWebBox = computed(() => {
      return store.resultCompanyBox?.infos;
    });

    const pageChange = async (goToPage) => {
      document.querySelector("body").classList.add("loading");
      store.companyParam.currentPage = goToPage;
      await store.actionGetCompanyAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const pageSizeChange = async (pageSize) => {
      document.querySelector("body").classList.add("loading");
      store.companyParam.pageSize = pageSize;
      store.companyParam.currentPage = 1;
      await store.actionGetCompanyAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    /* ======== 排序相關 ========= */

    const sortEvent = async (sortName) => {
      document.querySelector("body").classList.add("loading");
      if (store.companyParam.orderBy === sortName) {
        if (store.companyParam.isDesc) {
          store.companyParam.isDesc = false;
          store.companyParam.orderBy = "";
        } else {
          store.companyParam.isDesc = true;
        }
      } else {
        store.companyParam.orderBy = sortName;
        store.companyParam.isDesc = false;
      }
      await store.actionGetCompanyAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    /* ======== 刪除資料 ========= */

    let lightBoxSwitch = ref(false); // LightBox元件的開關
    let delIndex;

    const delData = async (e) => {
      document.querySelector("body").classList.add("loading");
      store.delCompany = e;
      await store.actionDeleteCompanyAsync();
      if (store.resultErrorMessage) remindLightBoxSwitch.value = true;
      else await store.actionGetCompanyAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const delLightBox = (index) => {
      lightBoxSwitch.value = true;
      delIndex = index;
    };

    const closeLightBox = (e) => {
      if (e === true) delData(delIndex);
      lightBoxSwitch.value = false;
    };

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.companyParam.companyId = null
      await store.actionGetCompanyAsync();
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    });

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = [
        "CompanyList",
        "CompanyAdd",
        "CompanyView",
        "CompanyEdit",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("company");
      }
    });

    return {
      store,
      companyWebBox,
      pageChange,
      pageSizeChange,
      lightBoxSwitch,
      delData,
      delLightBox,
      closeLightBox,
      routeLimit,
      free_amount,
      amount_list,
      remindLightBoxSwitch,
      sortEvent,
      SortBtn
    };
  },
};
</script>
