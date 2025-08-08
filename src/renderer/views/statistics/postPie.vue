<template>
	<div style="padding: 15px;" class="mod-config">
		<el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
			<el-form-item>
				<el-date-picker
					v-model="dataForm.dateRegin"
					type="daterange"
					range-separator="至"
					format="yyyy-MM-dd"
					value-format="yyyy-MM-dd"
					start-placeholder="开始日期"
					end-placeholder="结束日期">
				</el-date-picker>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="el-icon-search" @click="getDataList()">查询</el-button>
			</el-form-item>
		</el-form>
		<el-row :gutter="20">
			<el-col :span="12">
				<div id="pie1" :style="{width: '100%', height: '400px'}"></div>
			</el-col>
		</el-row>
		<el-row :gutter="20">
			<el-col :span="12">
				<div id="bar" :style="{width: '100%', height: '400px'}"></div>
			</el-col>
		</el-row>
	</div>
</template>

<script>
	import * as echarts from 'echarts';
	export default {
		data () {
			return {
				dataForm: {
					dateRegin: [],
				}
			}
		},
		components: {
			
		},
		mounted () {
			this.getDataList()
			this.initPie("pie")
			this.inithistogram()
		},
		methods: {
			getDataList(){
				if(this.dataForm.dateRegin.length == 0){
					this.dataForm.dateRegin.push(this.$moment().subtract('days', 7).format('YYYY-MM-DD'))
					this.dataForm.dateRegin.push(this.$moment().format('YYYY-MM-DD'))
				}
				this.initPie("pie")
				this.inithistogram()
			},
			// 获取数据列表
			initPie (id) {
				// console.log(this.$moment().subtract('days', 7).format('YYYY-MM-DD'))
				var option = {
					title: {
						text: '收文情况分类统计图',
						subtext: '',
						left: 'center'
					},
					tooltip: {
						trigger: 'item'
					},
					legend: {
						orient: 'vertical',
						left: 'left',
					},
					series: [
						{
							name: '访问来源',
							type: 'pie',
							radius: '50%',
							data: [
								{value: 1048, name: '搜索引擎'},
								{value: 735, name: '直接访问'},
								{value: 580, name: '邮件营销'},
								{value: 484, name: '联盟广告'},
								{value: 300, name: '视频广告'}
							],
							emphasis: {
								itemStyle: {
									shadowBlur: 10,
									shadowOffsetX: 0,
									shadowColor: 'rgba(0, 0, 0, 0.5)'
								}
							}
						}
					]
				}
				var myChart1 = echarts.init(document.getElementById('pie1'));
				myChart1.setOption(option)
			},
			inithistogram(){
				var x = []
				var y = []
				var option = {}
				var sql = `select a.key, IFNULL(b.value,0) as value from (
								SELECT SUBSTR(date('now', '1 day'),6, 10)  as key UNION  
								SELECT SUBSTR(date('now'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-1 day'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-2 day'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-3 day'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-4 day'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-5 day'),6, 10) as key
							) a
							LEFT JOIN ( SELECT SUBSTR(date(create_time),6, 10) as key, count( * ) AS value FROM post_file 
							where create_time > date('now', '-7 day') GROUP BY SUBSTR(date(create_time),6, 10) ) b ON a.key = b.key`
				this.db.execSQL(sql).then(data => {
					if (data){
						// console.log(data)
						data.forEach(element => {
							x.push(element.key)
							y.push(element.value)
						});
						option = {
							title: {
								text: '收文数量统计图',
								subtext: `${x[0]} 至 ${x[x.length - 1]}`,
								left: 'center'
							},
							xAxis: {
								type: 'category',
								data: x
							},
							yAxis: {
								type: 'value'
							},
							series: [{
								data: y,
								type: 'line'
							}]
						};
						var myChart = echarts.init(document.getElementById('bar'));
						myChart.setOption(option);
					}
				});
				
			},
		}
	}
</script>
