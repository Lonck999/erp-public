<template>
  <div class="content_box">
    <UserInformation />
    <LightBox
      :lightBoxSwitch="successLightBoxSwitch"
      :small="true"
      class="clock_jump"
    >
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/check-mark.svg" />
        <p>修改成功，重新登入後資料即可生效</p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="successLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="removeData">是</button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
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
    <p class="out_title">{{ title }}</p>
    <div
      class="content_main"
      :class="{
        none_department:
          treeData.children[0]?.name === '點擊新增部門' &&
          treeData.children[0]?.children?.length === 0,
      }"
    >
      <organization-chart :datasource="treeData" :key="render" />
    </div>
    <div class="btn_box jcc">
      <router-link to="/DepartmentList" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, onUpdated, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { useStoreDepartment } from "@/store/department";
import LightBox from "@/components/LightBox.vue";
import OrganizationChart from "vue3-organization-chart";
import "vue3-organization-chart/dist/orgchart.css";
import "@/assets/scss/tree.scss";
import router from "@/router";
import { resetEvent } from "@/assets/js/common";
import { onBeforeRouteLeave } from "vue-router";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Svg, LightBox, OrganizationChart },
  setup() {
    const store = useStoreDepartment();
    const route = useRoute();
    const successLightBoxSwitch = ref(false);
    const successMessage = ref(false);
    let lightBoxSwitch = ref(false);
    let remindLightBoxSwitch = ref(false);
    let findId = null;
    let addDataNumber = 1;
    let editIng = false;
    let addIng = false;
    let render = ref(0);
    let scrolled = 0;
    let treeData = ref({
      id: "-1",
      name: "root",
      title: "general manager",
      class: "test",
      children: [],
    });

    const createTree = (data) => {
      // 巫術，把資料生成為樹狀資料
      scrolled = document.querySelector(".chartOrgchartContainer").scrollLeft;
      treeData.value = {
        id: "-1",
        name: "root",
        title: "general manager",
        children: [],
      };

      treeData.value.children = rtnChildren(data);
      render.value++;
    };

    const rtnChildren = (par) => {
      // 巫術的一環
      let cArray = [];
      cArray = store.resultDepartment.infos
        .filter((e) => e.departmentParentId == par)
        .map((m) => {
          return {
            id: m.departmentId,
            name: m.departmentName,
            children: rtnChildren(m.departmentId),
          };
        });
      return cArray;
    };

    const searchDepartment = async () => {
      // 常會用到的渲染畫面，獨立做成一包
      document.querySelector("body").classList.add("loading");
      store.getDepartmentParam.companyId = parseInt(route.params.companyId);
      await store.actionGetSearchDepartmentAsync();
      if (store.resultDepartment.infos.length < 1) {
        store.postDepartmentParam.departmentName = "點擊新增部門";
        store.postDepartmentParam.departmentParentId = 0;
        store.postDepartmentParam.companyId = parseInt(route.params.companyId);
        await store.actionPostSearchDepartmentAsync();
        if (store.resultErrorMessage) router.go(-1);
        await searchDepartment();
      }
      createTree(store.resultDepartment.infos[0].departmentParentId);
      document.querySelector("body").classList.remove("loading");
    };

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      await searchDepartment();
      document.querySelector("body").classList.remove("loading");
    });

    const clickEvent = async (e) => {
      // 點擊事件的匯總，點樹狀圖會長出工具列，點工具列的按鈕也會引導到各自的事件
      if (e.target.id) {
        if (editIng) return;
        findId = e.target.id;
        let double = e.target
          .querySelector(".tree_tool_box")
          .classList.contains("focus");
        document
          .querySelectorAll(".tree_tool_box")
          .forEach((item) => item.classList.remove("focus"));
        double
          ? e.target.querySelector(".tree_tool_box").classList.remove("focus")
          : e.target.querySelector(".tree_tool_box").classList.add("focus");
      } else if (e.target.className === "add") {
        addData(findId);
      } else if (e.target.className === "edit") {
        editData(findId);
      } else if (e.target.className === "delete") {
        deleteData(findId);
      } else if (e.target.className === "check") {
        const domInput = document.querySelector(".editInput");
        if (domInput.value.trim() === "") return;
        if (addIng) {
          store.resultDepartment.infos.forEach((item, index) => {
            if (item.departmentId === findId) {
              store.postDepartmentParam.departmentParentId =
                item.departmentParentId;
              store.resultDepartment.infos[index].departmentName =
                domInput.value;
            }
          });
          store.postDepartmentParam.companyId = parseInt(
            route.params.companyId
          );
          store.postDepartmentParam.departmentName = domInput.value.trim();
          document.querySelector("body").classList.add("loading");
          await store.actionPostSearchDepartmentAsync();
          document.querySelector("body").classList.remove("loading");
          if (store.resultErrorMessage !== "") {
            remindLightBoxSwitch.value = true;
          } else {
            // successLightBoxSwitch.value = true
            successMessage.value = true;
          }
          addIng = false;
        } else {
          store.resultDepartment.infos.forEach((item, index) => {
            if (item.departmentId === parseInt(findId)) {
              store.resultDepartment.infos[index].departmentName =
                domInput.value.trim();
            }
          });
          store.putDepartmentParam.departmentId = parseInt(findId);
          store.putDepartmentParam.departmentName = domInput.value;
          store.putDepartmentParam.companyId = parseInt(route.params.companyId);
          document.querySelector("body").classList.add("loading");
          await store.actionPutSearchDepartmentAsync();
          document.querySelector("body").classList.remove("loading");
        }
        if (store.resultErrorMessage !== "") {
          remindLightBoxSwitch.value = true;
        } else {
          // successLightBoxSwitch.value = true
          successMessage.value = true;
          await searchDepartment();
        }
        domInput.remove();
        editIng = false;
      } else if (e.target.className === "close") {
        if (addIng) {
          store.resultDepartment.infos = store.resultDepartment.infos.filter(
            (item) => item.departmentId !== findId
          );
          createTree(store.resultDepartment.infos[0].departmentParentId);
          addDataNumber--;
          addIng = false;
        } else {
          const dom = document.getElementById(`${findId}`);
          document.querySelector(".editInput").remove();
          dom.querySelector(".tree_tool_box").innerHTML = `
        <a href="javascript:;" class="add"></a>
          <a href="javascript:;" class="edit"></a>
          <a href="javascript:;" class="delete"></a>
      `;
        }
        editIng = false;
      }
      document.querySelector("body").classList.remove("loading");
    };

    const addData = (id, nextWork) => {
      // 新增
      if (nextWork) {
        const dom = document.getElementById(`new${addDataNumber}`);
        dom.querySelector(".tree_tool_box").innerHTML = `
          <a href="javascript:;" class="check"></a>
          <a href="javascript:;" class="close"></a>
        `;
        dom.querySelector(".tree_tool_box").classList.add("focus");
        dom.querySelector(".chartTitle p").innerHTML +=
          "<input type='text' class='editInput'>";
        dom.querySelector(".chartTitle p .editInput").focus();
      } else {
        store.resultDepartment.infos.push({
          departmentId: `new${addDataNumber}`,
          departmentName: "",
          departmentParentId: parseInt(id),
        });
        createTree(store.resultDepartment.infos[0].departmentParentId);
        findId = `new${addDataNumber}`;
        editIng = true;
        addIng = true;
      }
    };

    const editData = (id) => {
      // 編輯
      editIng = true;
      const dom = document.getElementById(`${id}`);
      dom.querySelector(".tree_tool_box").innerHTML = `
        <a href="javascript:;" class="check"></a>
        <a href="javascript:;" class="close"></a>
      `;
      dom.querySelector(
        ".chartTitle p"
      ).innerHTML += `<input type="text" class="editInput" placeholder="${
        dom.querySelector(".chartTitle p").innerText
      }">`;
      dom.querySelector(".chartTitle p .editInput").focus();
    };

    const deleteData = (id) => {
      // 按下刪除按鍵
      lightBoxSwitch.value = true;
      store.deleteDepartmentParam.companyId = parseInt(route.params.companyId);
      store.deleteDepartmentParam.departmentId = parseInt(id);
    };

    const removeData = async () => {
      // 確認刪除
      if (store.resultDepartment.infos.length === 1) {
        lightBoxSwitch.value = false;
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "無法刪除初始部門";
        return;
      }
      document.querySelector("body").classList.add("loading");
      await store.actionDeleteSearchDepartmentAsync();
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage !== "") {
        remindLightBoxSwitch.value = true;
      } else {
        // successLightBoxSwitch.value = true
        successMessage.value = true;
        await searchDepartment();
      }
      lightBoxSwitch.value = false;
    };

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = ["DepartmentList", "DepartmentEdit"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("department");
      } else {
        if (successMessage.value === true) {
          store.successMessage = "hasSuccessMessage";
        }
      }
    });

    onUpdated(() => {
      // 套件被重新渲染後，重新註冊事件
      if (document.querySelectorAll(".chartNode").length > 1) {
        const dom = document.querySelectorAll(".chartNode");
        const tools = `
        <div class="tree_tool_box">
          <a href="javascript:;" class="add"></a>
          <a href="javascript:;" class="edit"></a>
          <a href="javascript:;" class="delete"></a>
        </div>
        `;
        dom.forEach((e) => {
          if (e.querySelector(".tree_tool_box")) {
            e.querySelector(".tree_tool_box").remove();
          }
          e.innerHTML += tools;
          e.removeEventListener("click", clickEvent);
          e.addEventListener("click", clickEvent);
        });
        document.querySelector(".chartOrgchartContainer").scroll({
          left: scrolled,
        });
      }
      if (addIng && document.getElementById(`new${addDataNumber}`)) {
        addData(findId, true);
      }
    });

    return {
      store,
      lightBoxSwitch,
      treeData,
      render,
      remindLightBoxSwitch,
      successLightBoxSwitch,
      successMessage,
      removeData,
    };
  },
};
</script>
