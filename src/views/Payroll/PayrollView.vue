<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn deep l_size long_size" @click="remindLightBoxSwitch = false">
          關閉
        </a>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="resignLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>是否同步職員離職日期？</p>
      </div>
      <div class="btn_box two jcc">
        <a href="javascript:;" class="btn yellow l_size long_size" @click="resignEvent">
          是
        </a>
        <a href="javascript:;" class="btn gray l_size long_size" @click="leaveSendEvent">
          否
        </a>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    <div class="content_main">
      <div class="pr_page_info">
        <a href="javascript:;" class="back" :class="{ stop: page.now === 0 }" @click="page.now--">
          <UseSvg name="arrow_b" />
        </a>
        <p>{{ page.now + 1 }}/{{ page.total }}</p>
        <a href="javascript:;" class="next" :class="{ stop: page.now + 1 === page.total }" @click="page.now++">
          <UseSvg name="arrow_b" />
        </a>
      </div>
      <template v-for="(data, id) in store.resultEmployeeSalaryPDF?.infos">
        <div class="scroll" v-if="id == page.now">
          <table width="100%" border="1" cellspacing="0" cellpadding="8">
            <tbody>
              <tr>
                <td colspan="6" align="center" style="font-size: 24px">
                  {{ data.salaryYear }}年{{ data.salaryMonth }}月{{
                    isLeave ? "離職作業明細表" : isCalculation ? "重新計算作業明細表" : "薪資發展明細表"
                  }}
                </td>
              </tr>
              <tr>
                <td>公司名稱</td>
                <td>{{ data.companyName }}</td>
                <td>到職日期</td>
                <td>
                  {{
                    data.startDate
                      ? dateFactory.dateFormatWithZero(new Date(data.startDate))
                      : ""
                  }}
                </td>
                <td>部門</td>
                <td>{{ data.departmentName }}</td>
              </tr>
              <tr>
                <td>薪資月份</td>
                <td>{{ data.salaryYear }}年{{ data.salaryMonth }}月</td>
                <td>離職日期</td>
                <td>
                  {{
                    data.endDate
                      ? dateFactory.dateFormatWithZero(new Date(data.endDate))
                      : ""
                  }}
                </td>
                <td>職稱</td>
                <td>{{ data.jobTitle }}</td>
              </tr>
              <tr>
                <td colspan="4"></td>
                <td>姓名</td>
                <td>{{ data.employeeName }}</td>
              </tr>
            </tbody>
          </table>
          <br />
          <table width="100%" border="1" cellspacing="0" cellpadding="8">
            <tbody>
              <tr>
                <td colspan="7" align="center" width="50%">應發項目</td>
                <td colspan="5" align="center" width="50%">應扣項目</td>
              </tr>
              <tr>
                <td align="center">項目</td>
                <td align="center">金額</td>
                <td colspan="2" align="center">加班別</td>
                <td align="center">倍率</td>
                <td align="center">時數</td>
                <td align="center">加班費</td>
                <td align="center">勞工自負額</td>
                <td align="center">金額</td>
                <td align="center">缺勤</td>
                <td align="center">時數</td>
                <td align="center">金額</td>
              </tr>
              <tr>
                <td align="center">本薪</td>
                <td align="right">{{ data.salary }}</td>
                <td colspan="2" rowspan="2">平日加班</td>
                <td align="center">1又1/3</td>
                <td align="center">{{ data.weekdayWorkOverTimeHour01 }}</td>
                <td align="center">{{ data.weekdayWorkOverTimeAmount01 }}</td>
                <td align="center">勞保費</td>
                <td align="right">{{ data.laborInsuranceBurden }}</td>
                <td align="center">曠職</td>
                <td align="center">{{ data.notClockHour }}</td>
                <td align="right">{{ data.notClockAmount }}</td>
              </tr>
              <tr>
                <td align="center">伙食津貼</td>
                <td align="right">{{ data.mealAllowance }}</td>
                <td align="center">1又2/3</td>
                <td align="center">{{ data.weekdayWorkOverTimeHour02 }}</td>
                <td align="center">{{ data.weekdayWorkOverTimeAmount02 }}</td>
                <td align="center">健保費</td>
                <td align="right">{{ data.healthInsuranceBurden }}</td>
                <td align="center">遲到(分)</td>
                <td align="center">{{ Math.floor(data.lateMinute) }}</td>
                <td align="right">{{ data.lateAmount }}</td>
              </tr>
              <tr>
                <td align="center">職務加給</td>
                <td align="right">{{ data.jobAllowance }}</td>
                <td rowspan="3">休假日出勤</td>
                <td>8小時以內</td>
                <td align="center">1</td>
                <td align="center">{{ data.holidayWorkOverTimeHour01 }}</td>
                <td align="center">{{ data.holidayWorkOverTimeAmount01 }}</td>
                <td align="center">自提勞退</td>
                <td align="right">{{ data.laborPension }}</td>
                <!-- <template v-if="data.salaryLeaves?.length > 1">
                  <td align="center">{{ data.salaryLeaves[1].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[1].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[1].leaveAmount }}</td>
                </template> -->
                <td align="center">早退(分)</td>
                <td align="center">{{ Math.floor(data.earlyMinute) }}</td>
                <td align="right">{{ data.earlyAmount }}</td>
              </tr>
              <tr>
                <td align="center">全勤獎金</td>
                <td align="right">{{ data.participationBonus }}</td>
                <td rowspan="2">逾8小時</td>
                <td align="center">1又1/3</td>
                <td align="center">{{ data.holidayWorkOverTimeHour02 }}</td>
                <td align="center">{{ data.holidayWorkOverTimeAmount02 }}</td>
                <td align="center">代扣物品</td>
                <td align="right">{{ data.withholdingItem }}</td>
                <template v-if="data.salaryLeaves?.length > 0">
                  <td align="center">{{ data.salaryLeaves[0].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[0].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[0].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td align="center">績效獎金</td>
                <td align="right">{{ data.performanceBonus }}</td>
                <td align="center">1又2/3</td>
                <td align="center">{{ data.holidayWorkOverTimeHour03 }}</td>
                <td align="center">{{ data.holidayWorkOverTimeAmount03 }}</td>
                <td align="center">代扣稅額</td>
                <td align="right">{{ data.withholdingTax }}</td>
                <template v-if="data.salaryLeaves?.length > 1">
                  <td align="center">{{ data.salaryLeaves[1].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[1].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[1].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td align="center">證照津貼</td>
                <td align="right">{{ data.certificateAllowance }}</td>
                <td rowspan="3">休息日加班</td>
                <td rowspan="2">8小時以內</td>
                <td align="center">1又1/3</td>
                <td align="center">{{ data.restDayWorkOverTimeHour01 }}</td>
                <td align="center">{{ data.restDayWorkOverTimeAmount01 }}</td>
                <td align="center">其他扣項</td>
                <td align="right">{{ data.withholding }}</td>
                <template v-if="data.salaryLeaves?.length > 2">
                  <td align="center">{{ data.salaryLeaves[2].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[2].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[2].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td align="center">出差津貼</td>
                <td align="right">{{ data.businessAllowance }}</td>
                <td align="center">1又2/3</td>
                <td align="center">{{ data.restDayWorkOverTimeHour02 }}</td>
                <td align="center">{{ data.restDayWorkOverTimeAmount02 }}</td>
                <td align="center" rowspan="8" colspan="2"></td>
                <template v-if="data.salaryLeaves?.length > 3">
                  <td align="center">{{ data.salaryLeaves[3].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[3].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[3].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td align="center">輪班津貼</td>
                <td align="right">{{ data.shiftAllowance }}</td>
                <td>逾8小時</td>
                <td align="center">2又2/3</td>
                <td align="center">{{ data.restDayWorkOverTimeHour03 }}</td>
                <td align="center">{{ data.restDayWorkOverTimeAmount03 }}</td>
                <template v-if="data.salaryLeaves?.length > 4">
                  <td align="center">{{ data.salaryLeaves[4].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[4].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[4].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td align="center">三節禮金</td>
                <td align="right">{{ data.holidayBonus }}</td>
                <td colspan="3" align="center">合計</td>
                <td colspan="2" align="right">
                  {{ data.workOverTimeTotalAmount }}
                </td>
                <template v-if="data.salaryLeaves?.length > 5">
                  <td align="center">{{ data.salaryLeaves[5].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[5].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[5].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td align="center">生日禮金</td>
                <td align="right">{{ data.birthdayBonus }}</td>
                <td colspan="3" align="center">加班總時數</td>
                <td align="center">{{ data.workOverTimeTotalHour }}</td>
                <td align="center">小時</td>
                <template v-if="data.salaryLeaves?.length > 6">
                  <td align="center">{{ data.salaryLeaves[6].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[6].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[6].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td align="center">資遣費</td>
                <td align="right">{{ data.severancePay }}</td>
                <td colspan="3" align="center">本月選擇補休時數</td>
                <td align="center">
                  {{ data.thisMonthChoseCompensatroyTime }}
                </td>
                <td align="center">小時</td>
                <template v-if="data.salaryLeaves?.length > 7">
                  <td align="center">{{ data.salaryLeaves[7].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[7].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[7].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td align="center" colspan="2" rowspan="3">&nbsp;</td>
                <td colspan="3" align="center">其他應發項目</td>
                <td colspan="2" align="center">金額</td>
                <template v-if="data.salaryLeaves?.length > 8">
                  <td align="center">{{ data.salaryLeaves[8].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[8].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[8].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td colspan="3" align="center">未休特別休假工資</td>
                <td colspan="2" align="right">{{ data.annualLeaveAmount }}</td>
                <template v-if="data.salaryLeaves?.length > 9">
                  <td align="center">{{ data.salaryLeaves[9].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[9].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[9].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td colspan="3" align="center">屆期未補休折發工資</td>
                <td colspan="2" align="right">
                  {{ data.compensatroyTimeOffAmount }}
                </td>
                <template v-if="data.salaryLeaves?.length > 10">
                  <td align="center">{{ data.salaryLeaves[10].leaveName }}</td>
                  <td align="center">{{ data.salaryLeaves[10].leaveHour }}</td>
                  <td align="right">{{ data.salaryLeaves[10].leaveAmount }}</td>
                </template>
                <template v-else>
                  <td align="center"></td>
                  <td align="right"></td>
                  <td align="right"></td>
                </template>
              </tr>
              <tr>
                <td align="center">合計</td>
                <td align="right">{{ data.salaryTotal }}</td>
                <td colspan="3" align="center">合計</td>
                <td colspan="2" align="right">{{ data.otherSalaryTotal }}</td>
                <td align="center">合計</td>
                <td align="right" colspan="4">
                  {{ data.laborPayTotal + data.absenceFromWorkTotal }}
                </td>
              </tr>
              <tr>
                <td colspan="2" align="center">平日每小時工資</td>
                <td colspan="3" align="right">
                  {{ data.weekdaySalaryForHour }}
                </td>
                <td colspan="7">&nbsp;</td>
              </tr>
              <tr>
                <td align="center">備註</td>
                <td colspan="11">{{ data.remark }}</td>
              </tr>
              <tr>
                <td colspan="7"></td>
                <td colspan="2" class="light">實發金額</td>
                <td colspan="3" align="right" class="light2">
                  {{ data.actualSalary }}
                </td>
              </tr>
            </tbody>
          </table>
          <br />
          <table width="100%" border="1" cellspacing="0" cellpadding="8">
            <tbody>
              <tr>
                <td colspan="2" rowspan="2" align="center">公司提撥退休金</td>
                <td colspan="2" align="center">個人特別休假</td>
                <td colspan="2" align="center">個人加班補休</td>
              </tr>
              <tr>
                <td colspan="2" align="center">
                  有效年度 :
                  {{ data.salaryYear }}
                </td>
                <td colspan="2" align="center">
                  勞雇雙方約定之補修期限 : {{ data.compensatroyTimeOff }}日
                </td>
              </tr>
              <tr>
                <td>公司提撥工資級距</td>
                <td align="right">{{ data.appropriationGrade }}</td>
                <td>經過遞延的特別休假時數</td>
                <td align="right">{{ data.deferredAnnualLeaveDays }}時</td>
                <td>至上月止未休補休時數</td>
                <td align="right">{{ data.unUsedCompensatroyTime }}小時</td>
              </tr>
              <tr>
                <td>公司提撥率</td>
                <td align="right">
                  {{ data.companyAppropriationRate }}
                  <template v-if="parseInt(data.companyAppropriationRate) >= 0">%</template>
                </td>
                <td>遞延已休的特別休假時數</td>
                <td align="right">{{ data.deferredUsedAnnualLeaveDays }}時</td>
                <td>本月選擇補休時數</td>
                <td align="right">
                  {{ data.thisMonthChoseCompensatroyTime }}小時
                </td>
              </tr>
              <tr>
                <td>公司提撥金</td>
                <td align="right">{{ data.companyLaborPension }}</td>
                <td>今年可休的特別休假時數</td>
                <td align="right">{{ data.annualLeaveDaysCount }}時</td>
                <td>本月已補休時數</td>
                <td align="right">
                  {{ data.thisMonthUsedCompensatroyTime }}小時
                </td>
              </tr>
              <tr>
                <td colspan="2" rowspan="3"></td>
                <td>今年已休的特別休假時數</td>
                <td align="right">{{ data.usedAnnualLeaveDays }}時</td>
                <td>屆期未補休折發工資時數</td>
                <td align="right">
                  {{ data.compensatroyTimeOffAmountHour }}小時
                </td>
              </tr>
              <tr>
                <td>今年未休的特別休假時數</td>
                <td align="right">{{ data.canTakeAnnualLeaveDays }}時</td>
                <td>至本月止未休補休時數</td>
                <td align="right">
                  {{ data.unUsedCompensatroyTimeThisMonth }}小時
                </td>
              </tr>
              <tr>
                <td>今年特別休假的請休時數</td>
                <td align="right">{{ data.thisYearUsedAnnualLeaveDays }}時</td>
              </tr>
            </tbody>
          </table>
          <!-- <table class="payroll_table">
          <thead>
            <tr class="pt_bg">
              <th colspan="24" class="pt_title">云英智慧資訊科技股份有限公司</th>
              <th colspan="12" class="pt_title">薪資條</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="3" rowspan="2" class="pt_title">姓名</td>
              <td colspan="6" rowspan="2">123</td>
              <td colspan="6" class="pt_title">薪資月份</td>
              <td colspan="6">123</td>
              <td colspan="6" class="pt_title">到職日期</td>
              <td colspan="6">123</td>
            </tr>
            <tr>
              <td colspan="6" class="pt_title">職稱名稱</td>
              <td colspan="6">123</td>
              <td colspan="6" class="pt_title">入帳日期</td>
              <td colspan="6">123</td>
            </tr>
            <tr class="pt_bg">
              <td colspan="18" class="tc pt_title">應發項目</td>
              <td colspan="18" class="tc pt_title">應扣項目</td>
            </tr>
            <tr class="one-four">
              <td colspan="9" class="pt_title">本薪</td>
              <td colspan="9">123</td>
              <td colspan="9" class="pt_title">勞保費</td>
              <td colspan="9">123</td>
            </tr>
            <tr class="one-four">
              <td colspan="9" class="pt_title">伙食津貼</td>
              <td colspan="9">123</td>
              <td colspan="9" class="pt_title">健保費</td>
              <td colspan="9">123</td>
            </tr>
            <tr class="one-four">
              <td colspan="9" class="pt_title">職務加給</td>
              <td colspan="9">123</td>
              <td colspan="9" class="pt_title">事假</td>
              <td colspan="9">123</td>
            </tr>
            <tr class="one-four">
              <td colspan="9" class="pt_title">生日禮金</td>
              <td colspan="9">123</td>
              <td colspan="9" class="pt_title">病假</td>
              <td colspan="9">123</td>
            </tr>
            <tr class="one-four">
              <td colspan="9" class="pt_title">資遣費</td>
              <td colspan="9">123</td>
              <td colspan="9" class="pt_title">代扣物品</td>
              <td colspan="9">123</td>
            </tr>
            <tr class="one-four">
              <td colspan="9" class="pt_title">三節獎金</td>
              <td colspan="9">123</td>
              <td colspan="9" class="pt_title">代扣稅款</td>
              <td colspan="9">123</td>
            </tr>
            <tr class="one-four">
              <td colspan="9" class="pt_title">出差津貼</td>
              <td colspan="9">123</td>
              <td colspan="9"></td>
              <td colspan="9"></td>
            </tr>
            <tr class="one-four">
              <td colspan="9" class="pt_title">合計 (A)</td>
              <td colspan="9">123</td>
              <td colspan="9" class="pt_title">合計 (B)</td>
              <td colspan="9">123</td>
            </tr>
            <tr class="one-four">
              <td colspan="9" class="pt_title">備註</td>
              <td colspan="9">123456789</td>
              <td colspan="9" class="pt_title">實發金額 (A-B)</td>
              <td colspan="9">123</td>
            </tr>
            <tr class="pt_bg">
              <td colspan="36" class="tc pt_title">假期資訊</td>
            </tr>
            <tr>
              <th colspan="4" class="pt_title tc">假別名稱</th>
              <th colspan="4" class="pt_title tc">上期結餘時數</th>
              <th colspan="4" class="pt_title tc">本期可休時數</th>
              <th colspan="4" class="pt_title tc">已休時數</th>
              <th colspan="4" class="pt_title tc">已結算時數</th>
              <th colspan="4" class="pt_title tc">剩餘時數</th>
              <th colspan="4" class="pt_title tc">待簽時數</th>
              <th colspan="4" class="pt_title tc">待簽通過後剩餘時數</th>
              <th colspan="4" class="pt_title tc">可請休期間</th>
            </tr>
            <tr>
              <td colspan="4" class="tc">特休</td>
              <td colspan="4" class="tc">123</td>
              <td colspan="4" class="tc">123</td>
              <td colspan="4" class="tc">123</td>
              <td colspan="4" class="tc">123</td>
              <td colspan="4" class="tc">123</td>
              <td colspan="4" class="tc">123</td>
              <td colspan="4" class="tc">123</td>
              <td colspan="4" class="tc">123</td>
            </tr>
            <tr class="pt_bg">
              <th colspan="18" class="pt_title">個人備註</th>
              <th colspan="18" class="pt_title">薪資條說明內容</th>
            </tr>
            <tr>
              <td colspan="18" class="tc">123456789</td>
              <td colspan="18" class="tc">123456789</td>
            </tr>
          </tbody>
        </table> -->
        </div>
      </template>
    </div>
    <div class="btn_box jcc" :class="{ three: isSend, two: isLeave }">
      <router-link to="/PayrollList" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
      <template v-if="isSend">
        <a href="javascript:;" class="btn yellow img_w16 l_size" @click="recalculate()">
          <UseSvg name="calculator"></UseSvg>
          重新試算
        </a>
        <a href="javascript:;" class="btn yellow img_w16 l_size" @click="sendEvent()">
          <UseSvg name="send"></UseSvg>
          發送全部
        </a>
      </template>
      <template v-if="isLeave">
        <a href="javascript:;" class="btn yellow img_w16 l_size" @click="resignLightBoxSwitch = true">
          <UseSvg name="send"></UseSvg>
          執行離職作業
        </a>
      </template>
      <template v-if="isCalculation">
        <a href="javascript:;" class="btn yellow img_w16 l_size" @click="leaveSendEvent">
          <UseSvg name="send"></UseSvg>
          執行重新計算作業
        </a>
      </template>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { useStoreEmployeeSalary } from "@/store/employeeSalary";
import { dateFactory, resetEvent } from "@/assets/js/common.js";
import LightBox from "@/components/LightBox.vue";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, UseSvg, LightBox },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const store = useStoreEmployeeSalary();
    const page = ref({
      total: 0,
      now: 0,
    });
    const isSend = computed(() => parseInt(route.params.type) === 1);
    const isLeave = computed(() => parseInt(route.params.type) === 3);
    const isCalculation = computed(() => parseInt(route.params.type) === 4);
    const remindLightBoxSwitch = ref(false);
    const resignLightBoxSwitch = ref(false);

    onBeforeRouteLeave(async (to) => {
      // 該事件在跳轉時執行
      const whitelist = ["PayrollList", "PayrollView"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (whitelist.indexOf(to.name) === -1) {
        // 如果不在白名單，就直接reset
        await resetEvent("payroll");
      } else {
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      const memory = JSON.parse(
        JSON.stringify(store.resultEmployeeSalaryPDF.infos)
      );
      const postMemory = JSON.parse(
        JSON.stringify(store.postEmployeeSalaryParam)
      );
      if (parseInt(route.params.type) === 3 || parseInt(route.params.type) === 4) {
        store.resultEmployeeSalaryPDF.infos = memory;
        page.value.total = memory?.length;
        store.postEmployeeSalaryParam = postMemory;
      } else {
        const salaryIds = route.params.ids.split("&").join(",");
        store.getEmployeeSalaryPDFParam.employeeSalaryIds = salaryIds;
        await store.actionGetEmployeeSalaryPDFAsync();
        page.value.total = store.resultEmployeeSalaryPDF.infos?.length;
      }

      document.querySelector("body").classList.remove("loading");
      // store.resultEmployeeSalaryPDF.infos[0].salaryLeaves = [
      //   {
      //     employeeLeaveId: null,
      //     leaveName: "事假",
      //     leaveHour: 1,
      //     leaveAmount: 100,
      //   },
      //   {
      //     employeeLeaveId: null,
      //     leaveName: "家庭照顧假",
      //     leaveHour: 2,
      //     leaveAmount: 200,
      //   },
      //   {
      //     employeeLeaveId: null,
      //     leaveName: "病假",
      //     leaveHour: 3,
      //     leaveAmount: 300,
      //   },
      //   {
      //     employeeLeaveId: null,
      //     leaveName: "生理假",
      //     leaveHour: 4,
      //     leaveAmount: 400,
      //   },
      // ];
    });

    const sendEvent = async () => {
      document.querySelector("body").classList.add("loading");
      store.putEmployeeSalarySendPDFParam.employeeSalaryIds =
        route.params.ids.split("&");
      await store.actionPutEmployeeSalarySendPDFAsync();
      if (store.resultErrorMessage !== "") {
        remindLightBoxSwitch.value = true;
      }
      document.querySelector("body").classList.remove("loading");
    };

    const recalculate = async () => {
      document.querySelector("body").classList.add("loading");
      store.getEmployeeSalaryCalculateByMonthParam.employeeId =
        store.resultEmployeeSalaryPDF.infos[page.value.now].employeeId;
      store.getEmployeeSalaryCalculateByMonthParam.companyId =
        store.resultEmployeeSalaryPDF.infos[page.value.now].companyId;
      store.getEmployeeSalaryCalculateByMonthParam.salaryYear =
        store.resultEmployeeSalaryPDF.infos[page.value.now].salaryYear;
      store.getEmployeeSalaryCalculateByMonthParam.salaryMonth =
        store.resultEmployeeSalaryPDF.infos[page.value.now].salaryMonth;
      await store.actionGetEmployeeSalaryCalculateByMonthAsync();
      for (let i in store.resultEmployeeSalaryPDF.infos[page.value.now]) {
        if (i in store.resultEmployeeSalaryCalculateByMonthList.info) {
          store.resultEmployeeSalaryPDF.infos[page.value.now][i] =
            store.resultEmployeeSalaryCalculateByMonthList.info[i];
        }
      }

      document.querySelector("body").classList.remove("loading");
    };

    const leaveSendEvent = async (skip) => {
      resignLightBoxSwitch.value = false;
      document.querySelector("body").classList.add("loading");
      await store.actionPostEmployeeSalaryAsync();
      document.querySelector("body").classList.remove("loading");

      if (store.resultErrorMessage !== "") {
        remindLightBoxSwitch.value = true;
      } else {
        if (skip !== "endDate") {
          router.go(-1);
        }
      }
    };

    const resignEvent = async () => {
      document.querySelector("body").classList.add("loading");
      await leaveSendEvent("endDate"); // 不能同步進行
      await store.actionPutEndDateByEmployeeSalaryAsync();
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage !== "") {
        remindLightBoxSwitch.value = true;
      } else {
        router.go(-1);
      }
    };

    return {
      store,
      page,
      isSend,
      isLeave,
      isCalculation,
      sendEvent,
      recalculate,
      dateFactory,
      remindLightBoxSwitch,
      resignLightBoxSwitch,
      leaveSendEvent,
      resignEvent,
    };
  },
};
</script>

<style lang="scss" scoped>
table {
  width: 100%;
  border: 1px solid black;
  min-width: 1000px;

  tr {
    border: 1px solid black;

    th,
    td {
      border: 1px solid black;
      padding: 6px;
      word-break: keep-all;
      vertical-align: middle;

      &.light {
        background: rgba(#18bfbf, 0.1);
        color: #18bfbf;
      }

      &.light2 {
        // background: rgba(#18bfbf,0.1);
        color: #18bfbf;
      }
    }
  }
}
</style>
