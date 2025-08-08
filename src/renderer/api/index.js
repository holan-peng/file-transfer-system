// 仅示例
import request from '@/utils/request'
// 需要传参的
// export const login = data => {
//     return request({
//         method: 'POST',
//         url: '/v1_0/authorizations',
//         data
 
//     })
// }
 
// 不需要传参的
export function connectCrad() {
    return request({
        method: 'POST',
        url: `/api/connect`,
    })
}

export function readCardCrad() {
  return request({
      method: 'POST',
      url: `/api/readCard`,
  })
}