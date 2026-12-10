<script>
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import { useStoreWorkflow } from "@/store/workflow";
import { useStoreDropdowns } from "@/store/dropdowns";
import { storeToRefs } from "pinia";
import { onMounted, ref, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { computed } from "@vue/reactivity";
import { routeInfo } from "@/assets/js/common";
import LightBox from "@/components/LightBox.vue";
export default {
  props: {
    title: String,
  },
  setup() {
    // route limit
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "WorkflowType")
    );
    // route
    const route = useRoute();
    const router = useRouter();
    const currentPage = computed(() => route.name);

    // workflow main
    const store = useStoreWorkflow();
    const { workflowParam, resultWorkflow } = storeToRefs(store);
    const {
      actionGetWorkflowAsync: getWorkflowAsync,
      actionPutWorkflowAsync: putWorkflowAsync,
    } = store;

    // company dropdown
    const commonStore = useStoreDropdowns();
    const {
      getResultDropdownCompany: companyDropdown,
      resultDropdownWorkflow: workflowDropdown,
      resultErrorMessage: resultErrorMessage,
    } = storeToRefs(commonStore);
    const {
      actionGetDropdownCompanyAsync: getCompanyDropdown,
      actionGetDropdownWorkflowAsync: getWorkflowDropdown,
    } = commonStore;
    const workflowOptions = ref();

    // dropdown
    const dropdown = ref();
    // const dropdownChange = async () => {
    //   workflowParam.value.companyId = dropdown.value;
    //   await getWorkflowAsync("all");
    // };

    const changeCompany = async () => {
      document.querySelector("body").classList.add("loading");
      workflowParam.value.companyId = dropdown.value;

      // await Promise.all([getWorkflowAsync("all"), isNeedReplace()]);
      await getWorkflowAsync("all");
      await isNeedReplace();
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage !== "") {
        putError.value = true;
        remindLightBoxSwitch.value = true;
      }
    };

    // reset button
    const resetting = ref(false);
    const resetBtn = async () => {
      document.querySelector("body").classList.add("loading");
      resetting.value = true;
      await getWorkflowAsync("all");
      resetting.value = false;
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage !== "") {
        putError.value = true;
        remindLightBoxSwitch.value = true;
      }
    };

    // save button
    const putParam = ref({});
    const saveBtn = async () => {
      document.querySelector("body").classList.add("loading");
      putParam.value.companyId = dropdown.value;

      const finalTarget = resultWorkflow.value.infos.filter(
        (item) => item.isNeed
      );
      putParam.value.workflowTypes = finalTarget.map(
        (item) => item.workflowType
      );
      await putWorkflowAsync(putParam.value);
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage !== "") {
        putError.value = true;
        remindLightBoxSwitch.value = true;
      } else {
        router.push({ name: "WorkflowType" });
      }
    };

    //remindLightBox
    const remindLightBoxSwitch = ref(false);
    const routerLink = ref({ switch: false, permission: false });

    onUnmounted(() => {
      // 該事件在跳轉時執行
      const whitelist = ["WorkflowType", "WorkflowTypeEdit"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          router.options.history.state.current.split("/")[1]
        ) !== -1
      ) {
        // 判斷即將跳轉過去的路由名稱是否有在白名單內
        sessionStorage.setItem(
          "storeData",
          JSON.stringify(workflowParam.value)
        );
        // 設置sessionStorage(網頁關掉之後就會自己消失的localStorage)
      } else {
        sessionStorage.removeItem("storeData");
        // 跳轉到非白名單的頁面，移除儲存的搜尋條件
      }
      sessionStorage.removeItem("isReload");
      // 只要畫面一跳轉"isReload"就會被拿掉，重新整理不會觸發這件事
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.$reset();
      commonStore.$reset();
      await getCompanyDropdown();
      if (commonStore.getResultDropdownCompany.infos.length === 0) {
        remindLightBoxSwitch.value = true;
        routerLink.value.permission = routeInfo.value.find(
          (item) => item.menuName === "CompanyList"
        )?.isCreate;
        commonStore.resultErrorMessage = "查無公司資料，請先新增";
        document.querySelector("body").classList.remove("loading");
        return;
      }

      const storeData = JSON.parse(sessionStorage.getItem("storeData"));
      if (!sessionStorage.getItem("isReload") && storeData) {
        // 沒有"isReload" & storeData有東西的情況下才會執行
        sessionStorage.setItem("isReload", "set");
        // 設置"isReload"，用來判斷是否重新整理過
        workflowParam.value = storeData;
      }

      showFirstCompanySetting();
      await Promise.all([
        getWorkflowDropdown(),
        getWorkflowAsync("all"),
      ]);
      // await getWorkflowDropdown();
      // await getWorkflowAsync("all");

      await isNeedReplace();
      document.querySelector("body").classList.remove("loading");

      if (store.resultErrorMessage !== "") {
        putError.value = true;
        remindLightBoxSwitch.value = true;
      }
    });

    function showFirstCompanySetting() {
      // const firstCompanyId = companyDropdown.value.infos[0].value;
      const firstCompanyId = JSON.parse(
        localStorage.getItem("erpUserInfo")
      ).companyId;
      workflowParam.value.companyId = firstCompanyId;
      dropdown.value = firstCompanyId;
    }

    async function isNeedReplace() {
      if (!resultWorkflow.value?.infos?.length) {
        workflowDropdown.value.infos.forEach((item) => (item.isNeed = false));
        return;
      }

      workflowDropdown.value.infos.map((item) => {
        const source = resultWorkflow.value.infos.find((target) => {
          return target.workflowType === item.value;
        });

        if (source) {
          item.isNeed = source.isNeed;
        }
      });
    }

    const putError = ref(false);

    return {
      store,
      companyDropdown,
      currentPage,
      dropdown,
      resetting,
      resultWorkflow,
      workflowOptions,
      workflowDropdown,
      routeLimit,
      remindLightBoxSwitch,
      commonStore,
      routerLink,
      putError,
      changeCompany,
      // dropdownChange,
      getCompanyDropdown,
      resetBtn,
      saveBtn,
    };
  },
  components: { UserInformation, ShowSvg, LightBox },
};
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p v-if="!putError">
          {{ commonStore.resultErrorMessage }}
        </p>
        <p v-else>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <router-link
          v-if="!putError"
          :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
          class="btn deep l_size long_size"
        >
          {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
        </router-link>
        <a
          v-else
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="(remindLightBoxSwitch = false), (putError = false)"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box">
        <div
          class="select_box"
          :class="{ disabled: currentPage === 'WorkflowTypeEdit' }"
        >
          <label class="select_main">
            <select required v-model="dropdown" @change="changeCompany()">
              <!-- <option value="" disabled>公司名稱</option> -->
              <template
                v-for="company in companyDropdown.infos"
                :key="company.value"
              >
                <option :value="company.value">{{ company.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <!-- <a href="javascript:;" class="btn search" @click="dropdownChange()">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a> -->
      </div>
      <div
        v-if="
          currentPage === 'WorkflowType' &&
          routeLimit.isUpdate &&
          store.resultErrorMessage === ''
        "
        class="btn_box listUse"
      >
        <router-link
          :to="{ name: 'WorkflowTypeEdit' }"
          class="btn yellow use_svg"
        >
          <ShowSvg name="edit"></ShowSvg>
          編輯
        </router-link>
      </div>
    </div>

    <div class="content_main mt_0 pt_rwd_1rem">
      <div
        class="label_form later"
        :class="{ stop_eventForm: currentPage === 'WorkflowType' }"
      >
        <template
          v-for="item in resultWorkflow?.infos"
          :key="item.workflowType"
        >
          <div class="radio_box">
            <b class="title">{{ item.workflowTypeName }}</b>
            <div class="radio_main mob_linear">
              <label>
                <input
                  type="radio"
                  :name="item.workflowType"
                  :value="true"
                  v-model="item.isNeed"
                />
                <b></b>
                是
              </label>
              <label>
                <input
                  type="radio"
                  :name="item.workflowType"
                  :value="false"
                  v-model="item.isNeed"
                />
                <b></b>
                否
              </label>
            </div>
          </div>
        </template>
      </div>
    </div>

    <div v-if="currentPage === 'WorkflowTypeEdit'" class="btn_box jcc three">
      <button
        type="submit"
        class="btn yellow img_w16 l_size"
        @click="saveBtn()"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <button
        class="btn gray l_size"
        :class="{ disabled: resetting }"
        @click="resetBtn()"
      >
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
      <router-link :to="{ name: 'WorkflowType' }" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

main {
  .content_box {
    .content_main {
      @include rwd1023 {
        margin: 0 -1rem;
        padding: 2.5rem 1rem;
        background-color: #fff;
      }
    }
  }
}
</style>
