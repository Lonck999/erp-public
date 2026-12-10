<template>
  <nav>
    <div class="menu" :class="phoneBtnSwitch ? 'close' : null">
      <div class="top_area">
        <a href="javascript:;" class="logo" @click="closeSwitch"></a>
        <a href="javascript:;" class="phone_btn" :class="phoneBtnSwitch ? null : 'close'" @click="phoneBtnEvent">
          <Svg name="hamburger"></Svg>
          <Svg name="close"></Svg>
        </a>
      </div>

      <div class="bottom_area">
        <UserInformation @closeRwdMenuEvent="closeRwdMenuEvent" />

        <ul class="menu_first">
          <li :class="{
            open:
              typeof menuFocus === 'object' && !isMiniSize
                ? menuFocus[0]
                : false,
            mini_open:
              typeof menuFocus === 'object' && isMiniSize
                ? menuFocus[0]
                : false,
          }">
            <a href="javascript:;" class="menu_first_link" data-link="Index" @click="closeSwitch">
              <b><Svg name="nav_00"></Svg></b>
              <p>首頁</p>
            </a>

          </li>

          <!-- QMS -->
          <!-- <li v-if="isShowQMSLink" :class="{
            open:
              typeof menuFocus === 'object' && !isMiniSize
                ? menuFocus[0]
                : false,
            mini_open:
              typeof menuFocus === 'object' && isMiniSize
                ? menuFocus[0]
                : false,
          }">

            <a href="javascript:;" class="menu_first_link" data-link="QMS_Index" @click="openQMSNewTab">
              <b><img :src="qms_icon" /></b>
              <p>QMS</p>
            </a>
          </li> -->

          <li v-for="(first, id) in filteredMenus" :key="id"
            :data-id="id" :class="{
              no_child: first.subMenus.length < 1,
              // d_rwd_none: !first.isCellPhone,
              open:
                typeof menuFocus === 'object' && !isMiniSize
                  ? menuFocus[id + 1]
                  : false,
              mini_open:
                typeof menuFocus === 'object' && isMiniSize
                  ? menuFocus[id + 1]
                  : false,
            }">
            <a href="javascript:;" class="menu_first_link"
              @click="first.menuId =REDACTED'second', first.menuName)"
              :data-link="first.menuName" data-floor="second">
              <b class="pseudo">
                <b class="badge_count" v-if="first.menuId =REDACTED">{{ getCountByMenuId(first.menuId) }}</b>
                <img v-if="first.menuId =REDACTED" :src="qms_icon" class="img_gray" alt="QMS" />
                <Svg v-else :name="first.menuIcon"></Svg>
              </b>
              <p :class="first.subMenus.length >= 1 ? null : 'no_child'">
                {{ first.menuTitle }}
                <b class="badge_count" v-if="first.menuId =REDACTED">{{ getCountByMenuId(first.menuId) }}</b>
                <Svg name="arrow_r"></Svg>
              </p>
            </a>

            <ul class="menu_second" v-if="first.menuId !== 58 && first.subMenus.length >= 1" :style="{
              height:
                typeof menuFocus === 'object' && menuFocus[id + 1]
                  ? `${54 * first.subMenus.length
                  }px`
                  : '0px',
            }">
              <li v-for="(second, sid) in first.subMenus" :key="sid" :class="{ d_rwd_none: !second.isCellPhone }">
                <a href="javascript:;" @click="navSwitch($event, id, sid, 'third', second.menuName)"
                  :data-link="second.menuName" data-floor="third" :class="{
                    focus:
                      typeof secondMenuFocus === 'object' && menuFocus[id + 1]
                        ? secondMenuFocus[sid]
                        : false,
                  }">
                  <b class="pseudo"></b>
                  <p :class="second.subMenus.length >= 1 ? null : 'no_child'">
                    {{ second.menuTitle }}
                    <b class="badge_count" v-if="first.menuId =REDACTED">{{ getCountByMenuId(second.menuId) }}</b>
                    <Svg name="arrow_r"></Svg>
                  </p>
                </a>

                <ul class="menu_third" v-if="second.subMenus.length >= 1">
                  <li v-for="(third, tid) in second.subMenus" :key="tid">
                    <a href="javascript:;" @click="
                      navSwitch($event, id, sid, 'fourth', third.menuName)
                      " :data-link="third.menuName">
                      <b class="pseudo"></b>
                      <p class="no_child">
                        {{ third.menuTitle }}
                      </p>
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script>
import { ref, onMounted, onUpdated, watch, watchEffect, computed, nextTick } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import { useRoute, useRouter } from "vue-router";
import Svg from "@/components/ShowSvg.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { useWorkflowSubstituteStore } from "@/store/workflowItem/substitute";
import { useWorkflowRentStore } from "@/store/workflowItem/rent";
import { useWorkflowItemWaitCountsStore } from "@/store/workflowItem/waitCounts";
import { storeToRefs } from "pinia";

import qms_icon from '@/assets/img/qms.svg'

export default {
  components: { UserInformation, Svg },
  setup() {
    // 手機版的漢堡選單
    let phoneBtnSwitch = ref(true);

    const navState = {
      // 用來判斷選單第二層、第三層是否已經被打開的布林值
      second: true,
      third: false,
    };

    const route = useRoute();
    const router = useRouter();
    const store = useStoreDropdowns();
    const isMiniSize = ref(false);
    const innerWidth = computed(() => window.innerWidth);

    // 用於待簽核數量提示 ---------------------------------------------------
    const storeWorkflow = useStoreWorkflowItem();
    const {
      actionGetWorkflowItemWaitCountAsync: getWorkflowItemWaitCount,
      actionGetWorkflowCancelWaitCountAsync: getWorkflowCancelWaitCount
    } = storeWorkflow;

    const storeWorkflowItemWaitCounts = useWorkflowItemWaitCountsStore();
    const { waitCounts: storeWaitCounts } = storeToRefs(storeWorkflowItemWaitCounts);

    const store_workflowRent = useWorkflowRentStore();
    const { getWorkflowItemRent } = store_workflowRent;
    const { param_get_forMenu: wfRentGetParam } = storeToRefs(store_workflowRent);

    const store_workflowSubstitute = useWorkflowSubstituteStore();
    const { getWorkflowItemSubstitute } = store_workflowSubstitute;
    const { param_get_forMenu: wfSubGetParam } = storeToRefs(store_workflowSubstitute);

    const totalWaitCounts = computed(() => {
      return Object.values(waitCounts.value).reduce((acc, curr) => acc + curr, 0);
    })
    const waitCounts = ref({
      sub: 0,
      rent: 0,
      sign: 0,
    });

    // 是否顯示 qms 連結
    const isShowQMSLink = ref(!!localStorage.getItem("YuninMgmtUserInfo"));

    const filteredMenus = computed(() => {
      return store.resultDropdownMenus.filter((item) => {
        if (item.menuId =REDACTED;
        }
        return true;
      });
    });

    const getWorkflowTotalCount = async () => {
      // 先取得簽核資訊
      const wf = store.resultDropdownMenus.find(e => e.menuId =REDACTED;

      // 遍歷子層，只撈指定的資料，再整理到wfCount裡面
      for (let item of wf.subMenus) {
        switch (item.menuId) {
          //簽核列表
          case 36:
            // 如果store已經有資料，直接使用
            if (storeWaitCounts.value.WorkflowItemList_waitCount !== null) {
              break;
            }
            // 如果store沒有資料，就自己抓
            let wfSignConfirmResult = {};
            let totalConfirm = 0;
            await getWorkflowItemWaitCount(null, wfSignConfirmResult);
            Object.values(wfSignConfirmResult).forEach(e => totalConfirm += e);

            let wfSignRejectResult = {};
            let totalReject = 0;
            await getWorkflowCancelWaitCount(null, wfSignRejectResult);
            Object.values(wfSignRejectResult).forEach(e => totalReject += e);

            waitCounts.value.sign = totalConfirm + totalReject;
            break;

          //租借簽核
          case 54:
            if (storeWaitCounts.value.WorkflowItem_Rent_waitCount !== null) {
              break;
            }

            let wfRentResult = {};
            await getWorkflowItemRent(wfRentGetParam.value, wfRentResult)
            waitCounts.value.rent = wfRentResult.totalCount;
            break;

          //代理人簽核列表
          case 9999:
            if (storeWaitCounts.value.WorkflowItem_Substitute_waitCount !== null) {
              break;
            }

            let wfSubResult = {};
            await getWorkflowItemSubstitute(wfSubGetParam.value, wfSubResult),
              waitCounts.value.sub = wfSubResult.totalCount;
            break;
        }
      }
    }

    const getCountByMenuId = REDACTED;
    }

    // 如果store裡面的waitCounts有變更就直接抓，就不用再重打api
    watch(() => storeWaitCounts.value.WorkflowItemList_waitCount, (newValue, oldValue) => {
      if (newValue !== oldValue) {
        waitCounts.value.sign = newValue ?? 0;
      }
    });
    watch(() => storeWaitCounts.value.WorkflowItem_Rent_waitCount, (newValue, oldValue) => {
      if (newValue !== oldValue) {
        waitCounts.value.rent = newValue ?? 0;
      }
    });
    watch(() => storeWaitCounts.value.WorkflowItem_Substitute_waitCount, (newValue, oldValue) => {
      if (newValue !== oldValue) {
        waitCounts.value.sub = newValue ?? 0;
      }
    });
    // ---------------------------------------------------------------------

    //  同網域導向進入 QMS
    const openQMSNewTab = () => {
      const erpUserInfo = localStorage.getItem("YuninMgmtUserInfo");
      if (erpUserInfo) {
        if (window.location.href.includes('localhost')) {
          const newWindow = window.open('http://api.example.com/StockMgmt/#/', "_blank");
          if (newWindow) {
            newWindow.localStorage.setItem("qmsUserInfo", erpUserInfo);
          }
        } else {
          const newWindow = window.open(`/StockMgmt/#/`, "_blank");
          if (newWindow) {
            newWindow.localStorage.setItem("qmsUserInfo", erpUserInfo);
          }
        }

      } else {
        // console.warn("沒有登入資訊");
      }
    };

    const closeSwitch = (e) => {
      if (route.name !== "Index") {
        navState.second = true;
        document
          .querySelector(".menu_first >li:first-of-type")
          .classList.add("open");
        phoneBtnSwitch.value = true;
        // closeNav(false)
        document.querySelector("body").classList.remove("stop_scroll");
        router.push({ name: "Index" });
      }
    };

    const navSwitch = (target, id, sid, floor, link) => {
      // target：被點擊的目標
      // id：目標所在的第一層的id (這些id都是從v-for裡面抓出來的)
      // sid：目標所在的第二層的id，如果目標是在第一層，sid為0
      // floor：被點擊的目標所在的階層
      if (document.querySelector(".mini_size") && floor === "second") return;
      // 迷你版是滑入事件，故強制跳過
      if (floor === "second") {
        // 判定點擊的是第一層
        let floorCount;
        // 檢測是否有rwd後要隱藏的選項
        if (phoneBtnSwitch.value === false)
          floorCount = filteredMenus.value[id].subMenus.filter(
            (e) => e.isCellPhone === true
          ).length;
        else floorCount = filteredMenus.value[id].subMenus.length;
        // 抓第二層選單的總數量

        if (target.target.nextSibling.tagName === "UL") {
          // 確認這個選單有沒有下一層

          if (navState.second) {
            // 用事先存好的布林值確認是否是第二次點擊
            target.target.parentNode.classList.contains("open") === true
              ? // 第二次點擊，先確認目標是不是已經打開的選單
              closeNav(false)
              : // 是，直接關掉
              openNav(target.target, "second", floorCount, "secondTime");
            // 否，把打開的關掉，再打開現在點的
          } else openNav(target.target, "second", floorCount, "normal");
          // 第一次點擊，純粹打開就好
        }
      } else if (floor === "third") {
        // 判定點擊的是第二層
        let floorCount =
          filteredMenus.value[id].subMenus[sid].subMenus.length;
        // 檢測是否有rwd後要隱藏的選項
        if (phoneBtnSwitch.value === false)
          floorCount = filteredMenus.value[id].subMenus[sid].subMenus.filter(
            (e) => e.rwdShow === true
          ).length;
        else floorCount = filteredMenus.value[id].subMenus[sid].subMenus.length;
        // 抓第三層選單的總數量
        if (target.target.nextSibling.tagName === "UL") {
          // 確認這個選單有沒有下一層
          if (navState.third) {
            // 用事先存好的布林值確認是否是第二次點擊
            target.target.parentNode.classList.contains("open") === true
              ? // 第二次點擊，先確認目標是不是已經打開的選單
              closeNav(true)
              : // 是，直接關掉
              openNav(target.target, "third", floorCount, "secondTime");
            // 否，把打開的關掉，再打開現在點的
          } else openNav(target.target, "third", floorCount, "normal");
          // 第一次點擊，純粹打開就好
        }
      }

      // 跳轉頁面就自動關閉手機板選單
      if (link !== "#" && link !== route.name && link !== "") {
        // document
        //   .querySelectorAll("li .focus")
        //   .forEach((e) => e.classList.remove("focus"));
        // target.target.classList.add("focus");
        phoneBtnSwitch.value = true;
        document.querySelector("body").classList.remove("stop_scroll");
      }
      if (link !== "") {
        if (link === "WorkflowItemList") {
          router.push({
            name: link,
            params: { workFlowType: "04", companyId: 0 },
          });
        } else if (link === "WorkflowItemListView") {
          router.push({
            name: link,
            params: { workFlowType: "04", companyId: 0 },
          });
        } else {
          router.push({ name: link });
        }
      }
    };

    const openNav = (target, floor, floorCount, situation) => {
      // target：被點擊的目標
      // floor：要打開的樓層
      // floorCount：目標的子選單的數量
      // situation：情境，第一次點擊與第二次點擊
      // 不知道之前哪裡有調整過了 但好像用不到了 → const floorHeight = window.innerWidth > 1279 ? 54 : 50;
      const floorHeight = 54;
      if (situation === "secondTime")
        // 是否為第二次點擊
        floor === "third" ? closeNav(true) : closeNav(false);
      // 開啟的是否為第三層，關閉事件有需要跳過的東西，這邊要先判定好
      target.nextSibling.style.height = `${floorCount * floorHeight}px`;
      // 直接改style，直接修改子選單的高度(原本為0px)
      target.parentNode.classList.add("open");
      // 給上一層的li加個"open"的class

      if (floor === "second") navState.second = true;
      // 確認開啟的是否為第二層，是的話把判斷用的布林值打開
      else {
        let originHeight = parseInt(
          target.parentNode.parentNode.style.height.split("px")[0]
        );
        // 不是，要做特殊處理，先抓出還沒打開第三層的第二層高度
        target.parentNode.parentNode.style.height = `${floorCount * floorHeight + originHeight
          }px`;
        // 直接改style，第二層原本的高度加上第三層的高度
        navState.third = true;
        // 把判斷用的布林值打開
      }
    };

    const closeNav = (skip) => {
      // 是否跳過特定流程
      const target = document.querySelector(".menu_second .open");
      // 抓DOM元素
      const floorHeight = window.innerWidth > 1279 ? 64 : 50;
      // 直接抓出某一個b的高度，以後選單改高度JS就不需要調整了
      if (target)
        // 確認第三層是否有被打開的選單
        target.parentNode.style.height = `${target.parentNode.clientHeight -
          floorHeight * target.lastElementChild.children.length
          }px`;
      // 第三層有被打開過了，第二層的總高度會包含第三層，扣掉第三層的高度後再套入
      document
        .querySelectorAll(".menu_third")
        .forEach((e) => (e.style.height = "0px"));
      // 抓出所有的第三層選單，高度歸零
      document
        .querySelectorAll(".menu_second .open")
        .forEach((e) => e.classList.remove("open"));
      // 抓出被打開的第���層選單，拿掉"open"的class
      navState.third = false;
      // 把判斷用的布林值關掉
      if (skip === false) {
        // 前面的程式有判斷過的，打開的是否為第三層，是的話就可以略過下面的關掉第二層的動作
        document
          .querySelectorAll(".menu_second")
          .forEach((e) => (e.style.height = "0px"));
        // 抓出所有的第二層選單，高度歸零
        document
          .querySelectorAll(".menu_first .open")
          .forEach((e) => e.classList.remove("open"));
        // 抓出被打開的第一層選單，拿掉"open"的class
        navState.second = false;
        // 把判斷用的布林值關掉
      }
    };

    const param = {};
    const menuFocus = ref([]);
    const secondMenuFocus = ref([]);

    const hasAuth = () => {
      return !!localStorage.getItem("erpUserInfo");
    };


    watch(route, async () => {
      // 防止登出時也觸發
      if (!hasAuth()) return;
      // 路由一改變就呼叫Focus事件
      await load();
    });

    const autoFocus = () => {
      // 鎖定選項remastered
      menuFocus.value = new Array(filteredMenus.value.length + 1);
      // 建立一個空的陣列，數量為API回傳的數字 + 1(首頁)，每一筆對應選單是否要打開
      const bread = Array.apply(
        null,
        document.querySelectorAll("main .bread_box a")
      );
      bread.shift();
      let res;
      let secRes;
      let skip;
      bread.forEach((item, breadIndex) => {
        // 分解麵包屑，一層一層去處理Focus判斷，這邊會從麵包屑的第二個開始找
        if (breadIndex === 0) {
          res = filteredMenus.value
            .map((storeItem, storeIndex) => {
              if (storeItem.menuTitle === item.innerText) {
                return {
                  item: storeItem,
                  index: storeIndex + 1,
                };
                // 對應第一層選單，先找出選單第一層有沒有符合麵包屑第二個的對象，有的話先把內容跟key存起來，沒有就判斷成首頁
              }
            })
            .filter((itemFilter) => itemFilter !== undefined);
          // 把沒找到的部分(undefined)給篩選掉，故"res"只會有一筆或是空陣列

          menuFocus.value[res.length === 0 ? 0 : res[0].index] = true;
          // 給首頁(menuFocus[0])，或是有找到的第一層(menuFocus[res[0].index])) true的值，html會自己給它"open"的class
          res.length > 0
            ? (secondMenuFocus.value = new Array(res[0].item.subMenus.length))
            : (skip = true);
          // 如果是首頁的話，把skip給打開，底下就不用再多跑多於的程式，反之，建立第二層的空陣列
        } else if (breadIndex === 1) {
          if (skip) return;
          // 跟上面的概念一模一樣
          secRes = res[0].item.subMenus
            .map((storeItem, storeIndex) => {
              if (storeItem.menuTitle === item.innerText) {
                return {
                  item: storeItem,
                  index: storeIndex,
                };
              }
            })
            .filter((itemFilter) => itemFilter !== undefined);
          secondMenuFocus.value[
            secRes.length === 0 ? 0 : secRes[0].index
          ] = true;
        } else {
          // 第三層預留
        }
      });
    };

    const load = async () => {
      await store.actionGetDropdownMenusAsync();
      isMiniSize.value = !!document.querySelector(".mini_size");
      // 畫面1024以下強制取消迷你版的選單
      window.addEventListener("resize", () => {
        if (window.innerWidth < 1024)
          document.querySelector("nav").classList.remove("mini_size");
      });

      // hover事件綁定
      const firstLink = document.querySelectorAll(".menu_first >li");

      firstLink.forEach((e) => {
        e.addEventListener("mouseover", () => navMiniHoverEvent(e, "enter"));
        e.addEventListener("mouseout", () => navMiniHoverEvent(e, "out"));
        // e.classList.remove("open")
      });

      autoFocus();

      // 讀取畫面後自動鎖定選項
      // const autoFind = () => {
      //   const name = document.querySelector(".bread_box .focus").innerText;
      //   const dom = Array.apply(
      //     null,
      //     document.querySelectorAll("li a .no_child")
      //   );
      //   const result = dom.filter((e) => e.innerText.trim() === name.trim());
      //   return result[0];
      // };

      // const target =
      //   document.querySelector(`a[data-link="${route.path.split("/")[1]}"]`) ??
      //   autoFind().parentElement;
      // target.classList.add("focus");
      // if (window.innerWidth > 1024)
      //   param.floorCount =
      //     target.parentElement.parentElement.parentElement.querySelectorAll(
      //       "ul > li"
      //     ).length;
      // else
      //   param.floorCount =
      //     target.parentElement.parentElement.parentElement.querySelectorAll(
      //       "ul > li:not(.d_rwd_none)"
      //     ).length;

      // param.target = target.parentElement.parentElement.previousSibling;
      // param.floor =
      //   target.getAttribute("data-floor") === "third" ? "second" : "third";
      // param.situation = "normal";
      // openNav(param.target, param.floor, param.floorCount, param.situation);
    };

    onMounted(async () => {
      await load();
      await getWorkflowTotalCount();
    });

    const navMiniHoverEvent = (e, situation) => {
      // hover事件
      if (document.querySelector(".mini_size")) {
        if (situation === "enter" && e.querySelector("ul")) {
          e.classList.add("open");
        } else e.classList.remove("open");
      }
    };

    const phoneBtnEvent = () => {
      phoneBtnSwitch.value = !phoneBtnSwitch.value;

      if (!phoneBtnSwitch.value) {
        document.querySelector("body").classList.add("stop_scroll");
      } else {
        document.querySelector("body").classList.remove("stop_scroll");
      }
    };

    onUpdated(async () => {
      if (store.resultDropdownMenus.length === 0) {

        if (!hasAuth()) return;
        await load();
      }
    });

    const closeRwdMenuEvent = () => {
      phoneBtnSwitch.value = true;
      document.querySelector("body").classList.remove("stop_scroll");
    };

    return {
      closeSwitch,
      phoneBtnSwitch,
      store,
      menuFocus,
      secondMenuFocus,
      isMiniSize,
      innerWidth,
      navSwitch,
      phoneBtnEvent,
      closeRwdMenuEvent,
      storeWorkflow,
      store_workflowSubstitute,
      store_workflowRent,
      waitCounts,
      getCountByMenuId,
      totalWaitCounts,
      hasAuth,
      openQMSNewTab,
      qms_icon,
      isShowQMSLink,
      filteredMenus,
    };
  },
};
</script>
