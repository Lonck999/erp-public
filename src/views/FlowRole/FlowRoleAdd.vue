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
    <Form
      id="flowRoleForm"
      name="flowRoleForm"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="content_main mt_0">
        <div class="label_form">
          <div
            class="text_box fullup"
            :class="{ type_red: errors.flowRoleName }"
          >
            <label class="text_main">
              <Field
                type="text"
                name="flowRoleName"
                aria-required=""
                v-model="bindDate.flowRoleName"
              />
              <b class="title">簽核角色</b>
            </label>
            <span v-show="errors.flowRoleName" class="remind_text">
              {{ errors.flowRoleName }}
            </span>
          </div>
          <div class="radio_box fullup">
            <b class="title">是否判斷部門</b>
            <div class="radio_main">
              <label>
                <input
                  type="radio"
                  :value="true"
                  v-model="bindDate.isSupervisor"
                /><b></b>是
              </label>
              <label>
                <input
                  type="radio"
                  :value="false"
                  v-model="bindDate.isSupervisor"
                /><b></b> 否
              </label>
            </div>
          </div>
        </div>
      </div>
    </Form>

    <div class="btn_box jcc">
      <button
        type="submit"
        class="btn yellow img_w16 l_size"
        form="flowRoleForm"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <router-link to="/FlowRoleList" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, onUnmounted } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { useStoreFlowRole } from "@/store/flowRole";
import LightBox from "@/components/LightBox.vue";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { resetEvent } from "@/assets/js/common";

export default {
  components: { UserInformation, Svg, LightBox, Form, Field },
  props: {
    title: String,
  },
  setup() {
    const store = useStoreFlowRole();
    const route = useRoute();
    const router = useRouter();
    const enforceRender = ref(0);
    const remindLightBoxSwitch = ref(false);
    const bindData = ref({
      flowRoleName: "",
      isSupervisor: true,
    });

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = ["FlowRoleList", "FlowRoleEdit", "FlowRoleAdd"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("flowRole");
      } else {
        store.putFlowRoleDataBox = {
          companyId: null,
          flowRoles: [
            {
              flowRoleId: null,
              flowRoleName: "",
              isSupervisor: true,
              sort: null,
            },
          ],
        };
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.putFlowRoleDataBox.companyId = parseInt(route.params.company);
      await store.actionGetFlowRoleAsync();
      document.querySelector("body").classList.remove("loading");
    });

    const onSubmit = async (values) => {
      document.querySelector("body").classList.add("loading");
      store.putFlowRoleDataBox.flowRoles[0].flowRoleName =
        bindData.value.flowRoleName;
      store.putFlowRoleDataBox.flowRoles[0].isSupervisor =
        bindData.value.isSupervisor;
      store.putFlowRoleDataBox.flowRoles[0].sort =
        store.resultFlowRole.infos.length + 1;

      if (store.resultFlowRole.infos.length > 0) {
        store.resultFlowRole.infos.push(store.putFlowRoleDataBox.flowRoles[0]);
        store.putFlowRoleDataBox.flowRoles = store.resultFlowRole.infos;
      }

      await store.actionPutFlowRoleAsync();
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage !== "") remindLightBoxSwitch.value = true;
      else router.push("/FlowRoleList");
    };

    const schema = computed(() => {
      return Yup.object().shape({
        flowRoleName: Yup.string().required("此為必填欄位"),
      });
    });

    const onInvalidSubmit = ({ values, errors, results }) => {
      const target = document.querySelector(".type_red");
      if (target) {
        const ww = window.innerWidth;
        let height;
        if (ww < 1024) {
          height = target.offsetTop - 88;
        } else {
          height = target.offsetTop - 16;
        }
        window.scroll({
          top: height,
          behavior: "smooth",
        });
      }
    };

    return {
      store,
      enforceRender,
      remindLightBoxSwitch,
      schema,
      bindDate: bindData,
      onSubmit,
      onInvalidSubmit,
    };
  },
};
</script>

<style lang="scss" scoped></style>
