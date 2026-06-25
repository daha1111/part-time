// API 配置 - 连接到后端服务
const BASE_URL = ''  // 使用 vue.config.js 代理，dev 时自动转发到 localhost:8080

const USER_TYPE_TO_CODE = {
  student: 1,
  merchant: 2,
  admin: 3
}

const USER_TYPE_TO_NAME = {
  1: 'student',
  2: 'merchant',
  3: 'admin'
}

function toBackendUserType(userType) {
  return USER_TYPE_TO_CODE[userType] || userType
}

function toFrontendUserType(userType) {
  return USER_TYPE_TO_NAME[userType] || userType
}

// Mock fallback 辅助函数：确保非 200 响应当作错误抛出
async function handleMockFallback(url, options) {
  const mockResult = await getMockData(url, options)
  if (mockResult.code !== 200) {
    const error = new Error(mockResult.message || '请求失败')
    error.backendResponded = true
    throw error
  }
  return mockResult
}

// 通用请求方法
async function request(url, options = {}) {
  const token = localStorage.getItem('token')
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    }
  }
  
  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  }

  // 移除管理端使用Mock数据的特殊逻辑，让所有用户类型都调用后端API
  // 后端已经配置了管理员账号：admin / 123456

    try {
    const response = await fetch(`${BASE_URL}${url}`, mergedOptions)
    
    // 检查响应是否成功
    if (!response.ok) {
      // 如果是400，可能参数有问题，记录详细日志后尝试mock降级
      if (response.status === 400) {
        console.error(`[400 Bad Request] URL: ${url}, Method: ${options.method || 'GET'}`)
        try {
          const errorData = await response.json()
          console.error(`[400 Bad Request] 后端错误信息:`, errorData)
        } catch (e) {
          const text = await response.text()
          console.error(`[400 Bad Request] 响应内容:`, text.substring(0, 500))
        }
        console.warn('[400] 尝试使用Mock数据降级:', url)
        return await handleMockFallback(url, options)
      }
      // 如果是502/404等，说明代理无法连接后端或接口不存在，尝试使用mock数据
      if (response.status === 502 || response.status === 0 || response.status === 404) {
        if (response.status === 404) {
          console.warn('后端接口不存在，正在使用Mock数据:', url)
        } else {
          console.warn('后端服务未运行，正在使用Mock数据:', url)
        }
        return await getMockData(url, options)
      }
      // 尝试解析错误响应
      let errorMsg = `HTTP error! status: ${response.status}`
      try {
        const errorData = await response.json()
        if (errorData.message) {
          errorMsg = errorData.message
        }
      } catch (e) {
        // 无法解析JSON错误
      }
      const error = new Error(errorMsg)
      error.backendResponded = true
      throw error
    }
    
    // 检查响应类型是否为JSON
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text()
      // 如果是HTML，说明后端未运行或返回了错误页面
      if (text.includes('<!DOCTYPE') || text.includes('<html')) {
        console.warn('后端服务未运行或返回HTML，正在使用Mock数据:', url)
        return await getMockData(url, options)
      }
      throw new Error(`非JSON响应: ${text.substring(0, 100)}...`)
    }
    
    const data = await response.json()
    
    if (data.code !== 200) {
      if (data.code === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        localStorage.removeItem('userType')
        window.location.href = '/login'
      }
      const error = new Error(data.message || '请求失败')
      error.backendResponded = true
      throw error
    }
    
    return data
  } catch (error) {
    if (error.backendResponded) {
      throw error
    }
    // 如果网络错误或后端未运行，尝试使用mock数据
    console.warn('请求失败，尝试使用Mock数据:', url, error.message)
    return await handleMockFallback(url, options)
  }
}

// Mock数据处理函数
async function getMockData(url, options) {
  // 延迟模拟网络请求
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // 从mock目录导入数据
  const { mockUsers, mockMerchants, mockAdmins, mockJobs, mockBookings } = await import('@/mock/data.js')
  
  // 辅助函数：生成密码更新的复合键（类型_用户ID，避免不同用户类型ID冲突）
  function getPasswordKey(user) {
    return `${user.type}_${user.id}`
  }

  // 辅助函数：校验密码（优先使用localStorage中已更新的密码）
  function checkMockPassword(user, inputPassword) {
    const updatedPasswords = JSON.parse(localStorage.getItem('mockUpdatedPasswords') || '{}')
    const key = getPasswordKey(user)
    const updated = updatedPasswords[key]
    return updated ? updated === inputPassword : user.password === inputPassword
  }

  function getCurrentMerchantId() {
    const userInfoStr = localStorage.getItem('userInfo')
    if (!userInfoStr) return null
    try {
      const userInfo = JSON.parse(userInfoStr)
      return userInfo.id || null
    } catch (e) {
      return null
    }
  }

  function findJob(jobId) {
    return mockJobs.find(j => j.id === Number(jobId))
  }

  function isApprovedJob(job) {
    return (job?.status ?? 1) === 1
  }

  // 辅助函数：在硬编码数组和注册用户中查找登录用户
  function findRegistered(typeField, array, username, password, updatedPasswords, registeredUsers) {
    // 先在硬编码数组中按 name 查找
    const hardUser = array.find(u => u.name === username && checkMockPassword(u, password))
    if (hardUser) {
      const synced = { ...hardUser }
      const pwKey = getPasswordKey(hardUser)
      if (updatedPasswords[pwKey]) synced.password = updatedPasswords[pwKey]
      return synced
    }
    // 再在注册用户中按 name 或 username 查找
    const regUser = registeredUsers.find(u =>
      u.type === typeField &&
      (u.name === username || u.studentId === username || u.merchantId === username) &&
      u.password === password
    )
    return regUser ? { ...regUser } : null
  }

  // 根据URL返回对应的mock数据
  if (url.includes('/api/user/login')) {
    const body = options.body ? JSON.parse(options.body) : {}
    const { username, password, userType } = body
    const normalizedUserType = toFrontendUserType(userType)

    // 读取已更新的密码映射
    const updatedPasswords = JSON.parse(localStorage.getItem('mockUpdatedPasswords') || '{}')
    // 读取注册用户
    const registeredUsers = JSON.parse(localStorage.getItem('mockRegisteredUsers') || '[]')

    if (normalizedUserType === 'student') {
      const user = findRegistered('student', mockUsers, username, password, updatedPasswords, registeredUsers)
      if (user) {
        return { code: 200, message: '登录成功', data: { token: user.token, userInfo: user } }
      }
    } else if (normalizedUserType === 'merchant') {
      const merchant = findRegistered('merchant', mockMerchants, username, password, updatedPasswords, registeredUsers)
      if (merchant) {
        return { code: 200, message: '登录成功', data: { token: merchant.token, userInfo: merchant } }
      }
    } else if (normalizedUserType === 'admin') {
      const admin = mockAdmins.find(a => a.name === username && checkMockPassword(a, password))
      if (admin) {
        const adminWithUpdatedPassword = { ...admin }
        const pwKey = getPasswordKey(admin)
        if (updatedPasswords[pwKey]) {
          adminWithUpdatedPassword.password = updatedPasswords[pwKey]
        }
        return { code: 200, message: '登录成功', data: { token: admin.token, userInfo: adminWithUpdatedPassword } }
      }
    }
    return { code: 401, message: '用户名或密码错误' }
  }
  
  if (url.includes('/api/user/register')) {
    const body = options.body ? JSON.parse(options.body) : {}
    const { username, password, phone, realName, userType } = body
    const frontendType = toFrontendUserType(userType)

    // 生成新用户并持久化到 localStorage，供登录时查找
    const newUser = {
      id: Date.now(),
      studentId: frontendType === 'student' ? username : undefined,
      merchantId: frontendType === 'merchant' ? username : undefined,
      name: realName || username,
      phone: phone || '',
      password: password,
      token: `mock-token-${Date.now()}`,
      type: frontendType === 'admin' ? 'admin' : frontendType || 'student',
      createdAt: new Date().toISOString()
    }

    const registeredUsers = JSON.parse(localStorage.getItem('mockRegisteredUsers') || '[]')
    registeredUsers.push(newUser)
    localStorage.setItem('mockRegisteredUsers', JSON.stringify(registeredUsers))

    return { code: 200, message: '注册成功', data: { token: newUser.token, userInfo: newUser } }
  }
  
  if (url.includes('/api/user/info')) {
    const token = localStorage.getItem('token')
    const registeredUsers = JSON.parse(localStorage.getItem('mockRegisteredUsers') || '[]')
    const user = [...mockUsers, ...mockMerchants, ...mockAdmins, ...registeredUsers].find(u => u.token === token)
    if (user) {
      // 同步已更新的密码
      const updatedPasswords = JSON.parse(localStorage.getItem('mockUpdatedPasswords') || '{}')
      const syncedUser = { ...user }
      const pwKey = getPasswordKey(user)
      if (updatedPasswords[pwKey]) {
        syncedUser.password = updatedPasswords[pwKey]
      }
      return { code: 200, message: 'success', data: syncedUser }
    }
    return { code: 401, message: '用户未登录' }
  }
  
  if (url.includes('/api/user/update')) {
    return { code: 200, message: '更新成功', data: {} }
  }
  
  if (url.includes('/api/user/password')) {
    // 修改密码 - 需验证旧密码
    const body = options.body ? JSON.parse(options.body) : {}
    const { oldPassword, newPassword } = body
    
    // 获取当前登录用户信息验证旧密码
    const userInfoStr = localStorage.getItem('userInfo')
    const savedUserType = localStorage.getItem('userType') || 'student'
    let currentUser = null
    if (userInfoStr) {
      try {
        const userInfo = JSON.parse(userInfoStr)
        // 找到当前类型的用户，避免跨类型 id 冲突
        const allUsers = savedUserType === 'merchant' ? mockMerchants
          : savedUserType === 'admin' ? mockAdmins
          : mockUsers
        const matchedUser = allUsers.find(u => u.id === userInfo.id)
        
        // 优先检查是否有已更新的密码（使用复合键）
        const updatedPasswords = JSON.parse(localStorage.getItem('mockUpdatedPasswords') || '{}')
        const pwKey = getPasswordKey(matchedUser || { type: savedUserType, id: userInfo.id })
        const currentPassword = updatedPasswords[pwKey] || matchedUser?.password
        
        currentUser = userInfo
        if (currentPassword && currentPassword !== oldPassword) {
          return { code: 400, message: '原密码错误' }
        }
      } catch (e) {
        // 解析失败则放行
      }
    }
    
    if (!newPassword || newPassword.length < 6) {
      return { code: 400, message: '新密码长度不能少于6位' }
    }
    
    // 使用复合键将新密码持久化到 localStorage，供后续登录使用
    if (currentUser) {
      const updatedPasswords = JSON.parse(localStorage.getItem('mockUpdatedPasswords') || '{}')
      const pwKey = `${savedUserType}_${currentUser.id}`
      updatedPasswords[pwKey] = newPassword
      localStorage.setItem('mockUpdatedPasswords', JSON.stringify(updatedPasswords))
    }
    
    return { code: 200, message: '密码修改成功', data: {} }
  }
  
  if (url.includes('/api/job/list')) {
    // 学生端：只允许查看 status=1（已通过）的职位
    const urlObj = new URL('http://localhost' + url)
    const status = urlObj.searchParams.get('status')
    
    let filteredJobs = mockJobs
    if (status !== null && status !== undefined && status !== '') {
      filteredJobs = mockJobs.filter(j => (j.status ?? 1) === parseInt(status))
    } else {
      // 没有传 status 参数时，默认只显示已通过的
      filteredJobs = mockJobs.filter(j => (j.status ?? 1) === 1)
    }
    
    return { 
      code: 200, 
      message: 'success', 
      data: { 
        list: filteredJobs, 
        total: filteredJobs.length,
        pageNum: 1,
        pageSize: 10 
      } 
    }
  }
  
  if (url.match(/\/api\/job\/\d+/)) {
    const id = parseInt(url.split('/').pop())
    const job = mockJobs.find(j => j.id === id)
    if (isApprovedJob(job)) {
      return { code: 200, message: 'success', data: job }
    }
    return { code: 404, message: '岗位不存在' }
  }
  
  if (url.includes('/api/job/hot')) {
    const hotJobs = mockJobs.filter(j => j.isHot && isApprovedJob(j)).slice(0, 5)
    return { code: 200, message: 'success', data: hotJobs }
  }
  
  if (url.includes('/api/job/latest')) {
    const latestJobs = mockJobs
      .filter(isApprovedJob)
      .sort((a, b) => new Date(b.publishTime) - new Date(a.publishTime))
      .slice(0, 10)
    return { code: 200, message: 'success', data: latestJobs }
  }
  
  if (url.includes('/api/job/publish')) {
    // 商家发布兼职，默认状态为待审核(0)
    const body = options.body ? JSON.parse(options.body) : {}
    const userInfoStr = localStorage.getItem('userInfo')
    let publisherName = '商家'
    let publisherPhone = ''
    let merchantId = 1
    if (userInfoStr) {
      try {
        const userInfo = JSON.parse(userInfoStr)
        publisherName = userInfo.name || userInfo.contactPerson || '商家'
        publisherPhone = userInfo.phone || ''
        merchantId = userInfo.id || 1
      } catch (e) { /* ignore */ }
    }
    const salaryType = body.salaryType || 1
    const salarySuffix = salaryType === 1 ? '元/小时' : salaryType === 2 ? '元/天' : '元/月'
    const newJob = {
      id: mockJobs.length + 1,
      title: body.title || '未命名兼职',
      type: body.categoryId || '其他',
      salary: `${body.salary || 0}${salarySuffix}`,
      salaryValue: body.salary || 0,
      salaryType: salaryType,
      settlementType: body.settlementType || 1,
      location: body.location || body.address || '',
      address: body.address || '',
      workTime: body.workTime || '',
      requirements: body.requirements || '',
      responsibilities: body.description || body.responsibilities || '',
      publisher: publisherName,
      publisherPhone: publisherPhone || body.contactPhone || '',
      contactName: body.contactName || publisherName,
      contactPhone: body.contactPhone || publisherPhone,
      publishTime: new Date().toISOString().slice(0, 10),
      remaining: body.recruitCount || 1,
      total: body.recruitCount || 1,
      recruitCount: body.recruitCount || 1,
      isHot: false,
      status: 0,
      merchantId: merchantId,
      createTime: new Date().toISOString(),
      applyCount: 0
    }
    // 添加到 mockJobs（运行时内存中）
    mockJobs.push(newJob)
    return { code: 200, message: '提交成功，等待管理员审核', data: newJob }
  }
  
  if (url.includes('/api/job/update')) {
    return { code: 200, message: '更新成功', data: {} }
  }
  
  if (url.includes('/api/job/delete')) {
    return { code: 200, message: '删除成功', data: {} }
  }
  
  if (url.includes('/api/job/my')) {
    // 获取当前商家ID
    const userInfoStr = localStorage.getItem('userInfo')
    let merchantId = null
    if (userInfoStr) {
      try {
        const userInfo = JSON.parse(userInfoStr)
        merchantId = userInfo.id
      } catch (e) { /* ignore */ }
    }
    // 筛选当前商家的职位（根据 merchantId）
    const myJobs = mockJobs.filter(j => j.merchantId === merchantId)
      .map(j => ({
        ...j,
        createTime: j.publishTime,
        categoryName: j.type,
        applyCount: 0
      }))
    return { code: 200, message: 'success', data: myJobs }
  }
  
  if (url.includes('/api/category/list')) {
    const categories = [
      { id: 1, name: '家教' },
      { id: 2, name: '校园内勤' },
      { id: 3, name: '校外兼职' },
      { id: 4, name: '实习' }
    ]
    return { code: 200, message: 'success', data: categories }
  }
  
  if (url.includes('/api/application/apply')) {
    const body = options.body ? JSON.parse(options.body) : {}
    const newBooking = {
      id: Date.now(),
      userId: body.userId || 1,
      jobId: body.jobId,
      jobTitle: mockJobs.find(j => j.id === body.jobId)?.title || '',
      bookTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
      status: '已预定',
      name: body.realName || body.name || '',
      phone: body.phone || '',
      availableTime: body.availableTime || '',
      remark: body.remark || ''
    }
    return { code: 200, message: '预定成功', data: newBooking }
  }
  
  if (url.includes('/api/application/my')) {
    // 附加岗位状态，用于判断是否已下架
    const enrichedBookings = mockBookings.map(b => {
      const job = mockJobs.find(j => j.id === b.jobId)
      return {
        ...b,
        jobStatus: job ? job.status : null,
        jobAddress: job ? (job.address || job.location) : ''
      }
    })
    return { code: 200, message: 'success', data: { list: enrichedBookings, total: enrichedBookings.length } }
  }
  
  if (url.includes('/api/application/received')) {
    const merchantId = getCurrentMerchantId()
    const visibleBookings = mockBookings
      .map(b => {
        const job = findJob(b.jobId)
        return {
          ...b,
          jobStatus: job ? job.status : null,
          jobAddress: job ? (job.address || job.location) : ''
        }
      })
      .filter(b => {
        const job = findJob(b.jobId)
        const belongsToCurrentMerchant = merchantId === null || job?.merchantId === merchantId
        return belongsToCurrentMerchant && job && job.status !== 2
      })
    return { code: 200, message: 'success', data: { list: visibleBookings, total: visibleBookings.length } }
  }
  
  if (url.includes('/api/application/cancel')) {
    return { code: 200, message: '取消成功', data: {} }
  }
  
  if (url.includes('/api/application/status')) {
    return { code: 200, message: '状态更新成功', data: {} }
  }
  
  if (url.includes('/api/application/job/')) {
    const jobId = parseInt(url.match(/\/api\/application\/job\/(\d+)/)?.[1] || '0')
    const job = findJob(jobId)
    if (!job || job.status === 2) {
      return { code: 200, message: 'success', data: { list: [], total: 0 } }
    }
    const list = mockBookings.filter(b => Number(b.jobId) === jobId)
    return { code: 200, message: 'success', data: { list, total: list.length } }
  }
  
  if (url.includes('/api/favorite/add')) {
    return { code: 200, message: '收藏成功', data: {} }
  }
  
  if (url.includes('/api/favorite/remove')) {
    return { code: 200, message: '取消收藏成功', data: {} }
  }
  
  if (url.includes('/api/favorite/check')) {
    return { code: 200, message: 'success', data: { isFavorited: false } }
  }
  
  if (url.includes('/api/favorite/my')) {
    return { code: 200, message: 'success', data: { list: [], total: 0 } }
  }
  
  if (url.includes('/api/resume/my')) {
    return { code: 200, message: 'success', data: null }
  }

  if (url.includes('/api/resume/public')) {
    return { code: 200, message: 'success', data: [] }
  }
  
  if (url.includes('/api/resume/save')) {
    return { code: 200, message: '保存成功', data: {} }
  }
  
  if (url.includes('/api/resume/delete')) {
    return { code: 200, message: '删除成功', data: {} }
  }

  // ============ 举报相关 Mock ============

  if (url.includes('/api/admin/reports')) {
    // 管理端举报列表
    const mockReports = [
      {
        id: 1, reporterId: 101, reporterName: '张三', reporterType: 'student',
        reporterPhone: '13800138001', reportedUserId: 10, reportedUserName: '校园发单员',
        reportedType: 'job', reportedUserPhone: '13900139001',
        reportType: '虚假信息', content: '岗位描述与实际工作内容不符', evidence: '',
        status: 0, handleRemark: null, handleUserId: null, handleTime: null,
        createdAt: '2026-05-20T10:30:00', updatedAt: '2026-05-20T10:30:00'
      },
      {
        id: 2, reporterId: 102, reporterName: '李四', reporterType: 'merchant',
        reporterPhone: '13800138002', reportedUserId: 201, reportedUserName: '王五',
        reportedType: 'student', reportedUserPhone: '13900139002',
        reportType: '其他', content: '该学生多次报名后无故不来', evidence: 'http://example.com/pic.jpg',
        status: 0, handleRemark: null, handleUserId: null, handleTime: null,
        createdAt: '2026-05-19T14:20:00', updatedAt: '2026-05-19T14:20:00'
      },
      {
        id: 3, reporterId: 103, reporterName: '赵六', reporterType: 'student',
        reporterPhone: '13800138003', reportedUserId: 11, reportedUserName: '图书馆管理员',
        reportedType: 'job', reportedUserPhone: '13900139003',
        reportType: '涉及诈骗', content: '要求先交押金，疑似诈骗', evidence: '',
        status: 1, handleRemark: '已核实，已下架该岗位', handleUserId: 1, handleTime: '2026-05-18T09:00:00',
        createdAt: '2026-05-18T08:00:00', updatedAt: '2026-05-18T09:00:00'
      }
    ]

    // 处理筛选
    let filteredReports = [...mockReports]
    const urlObj = new URL('http://localhost' + url)
    const keyword = urlObj.searchParams.get('keyword')
    const reporterType = urlObj.searchParams.get('reporterType')
    const reportedType = urlObj.searchParams.get('reportedType')
    const status = urlObj.searchParams.get('status')
    const pageNum = parseInt(urlObj.searchParams.get('pageNum') || '1')
    const pageSize = parseInt(urlObj.searchParams.get('pageSize') || '10')

    if (keyword) {
      const kw = keyword.toLowerCase()
      filteredReports = filteredReports.filter(r =>
        (r.content && r.content.toLowerCase().includes(kw)) ||
        (r.reportType && r.reportType.toLowerCase().includes(kw))
      )
    }
    if (reporterType) {
      filteredReports = filteredReports.filter(r => r.reporterType === reporterType)
    }
    if (reportedType) {
      filteredReports = filteredReports.filter(r => r.reportedType === reportedType)
    }
    if (status !== null && status !== undefined && status !== '') {
      filteredReports = filteredReports.filter(r => r.status === parseInt(status))
    }

    const total = filteredReports.length
    const start = (pageNum - 1) * pageSize
    const list = filteredReports.slice(start, start + pageSize)

    return {
      code: 200, message: 'success',
      data: { list, total, pageNum, pageSize }
    }
  }

  if (url.match(/\/api\/admin\/report\/\d+/) && !url.includes('/status/')) {
    // 管理端举报详情 (GET) 和 删除 (DELETE)
    if (options.method === 'DELETE') {
      return { code: 200, message: '删除成功', data: null }
    }
    // GET 详情
    const id = parseInt(url.split('/').pop())
    const mockReports = [
      { id: 1, reporterId: 101, reporterName: '张三', reporterType: 'student', reporterPhone: '13800138001', reportedUserId: 10, reportedUserName: '校园发单员', reportedType: 'job', reportedUserPhone: '13900139001', reportType: '虚假信息', content: '岗位描述与实际工作内容不符', evidence: '', status: 0, handleRemark: null, handleUserId: null, handleTime: null, createdAt: '2026-05-20T10:30:00' }
    ]
    const report = mockReports.find(r => r.id === id)
    return report ? { code: 200, message: 'success', data: report } : { code: 404, message: '举报不存在', data: null }
  }

  if (url.includes('/api/admin/report/status/')) {
    // 管理端处理举报
    return { code: 200, message: '状态更新成功', data: null }
  }

  if (url.includes('/api/report/my')) {
    // 我的举报列表 - 根据 reporterId 返回当前用户的举报记录
    const urlObj = new URL('http://localhost' + url)
    const reporterId = parseInt(urlObj.searchParams.get('reporterId') || '1')
    const pageNum = parseInt(urlObj.searchParams.get('pageNum') || '1')
    const pageSize = parseInt(urlObj.searchParams.get('pageSize') || '10')

    const allMockReports = [
      {
        id: 1, reporterId: 1, reporterName: '张三', reporterType: 'student',
        reporterPhone: '13800138001', reportedUserId: 10, reportedUserName: '校园发单员',
        reportedType: 'job', reportedUserPhone: '13900139001',
        reportType: '虚假信息', content: '岗位描述与实际工作内容不符，实际工作要求全天候到岗但描述中只说周末', evidence: '',
        status: 0, handleRemark: null, handleUserId: null, handleTime: null,
        createdAt: '2026-06-10T10:30:00', updatedAt: '2026-06-10T10:30:00'
      },
      {
        id: 2, reporterId: 1, reporterName: '张三', reporterType: 'student',
        reporterPhone: '13800138001', reportedUserId: 11, reportedUserName: '图书馆管理员',
        reportedType: 'job', reportedUserPhone: '13900139003',
        reportType: '涉及收费', content: '要求先交200元押金才给安排工作，疑似诈骗', evidence: 'http://example.com/evidence1.jpg',
        status: 1, handleRemark: '已核实并下架该岗位', handleUserId: 1, handleTime: '2026-06-11T09:00:00',
        createdAt: '2026-06-08T14:20:00', updatedAt: '2026-06-11T09:00:00'
      },
      {
        id: 3, reporterId: 1, reporterName: '张三', reporterType: 'student',
        reporterPhone: '13800138001', reportedUserId: 2, reportedUserName: '李四',
        reportedType: 'student', reportedUserPhone: '13900139002',
        reportType: '其他', content: '该学生多次抢我预约的岗位并恶意占位', evidence: '',
        status: 0, handleRemark: null, handleUserId: null, handleTime: null,
        createdAt: '2026-06-12T08:00:00', updatedAt: '2026-06-12T08:00:00'
      },
      {
        id: 4, reporterId: 2, reporterName: '李四', reporterType: 'student',
        reporterPhone: '13800138002', reportedUserId: 1, reportedUserName: '张三',
        reportedType: 'student', reportedUserPhone: '13800138001',
        reportType: '骚扰', content: '该学生多次在平台私信骚扰我', evidence: '',
        status: 0, handleRemark: null, handleUserId: null, handleTime: null,
        createdAt: '2026-06-09T16:00:00', updatedAt: '2026-06-09T16:00:00'
      }
    ]

    let filtered = allMockReports.filter(r => r.reporterId === reporterId)
    const total = filtered.length
    const start = (pageNum - 1) * pageSize
    const list = filtered.slice(start, start + pageSize)

    return {
      code: 200, message: 'success',
      data: { list, total, pageNum, pageSize }
    }
  }

  if (url.includes('/api/report') && options.method === 'POST') {
    // 提交举报 (POST /api/report)
    return { code: 200, message: '举报成功', data: null }
  }

  if (url.includes('/api/carousel/list')) {
    const { mockCarouselData } = await import('@/mock/data.js')
    return { code: 200, message: 'success', data: mockCarouselData }
  }

  // ============ 管理端 API Mock ============

  // 管理端仪表盘统计
  if (url.includes('/api/admin/stats/dashboard')) {
    const pendingCount = mockJobs.filter(j => j.status === 0).length
    return {
      code: 200,
      message: 'success',
      data: {
        totalUsers: 5,
        studentCount: 2,
        merchantCount: 2,
        jobCount: mockJobs.length,
        pendingJobs: pendingCount,
        todayBookings: 3
      }
    }
  }

  // 管理端近七日发布量
  if (url.includes('/api/admin/stats/recent-jobs')) {
    const now = new Date('2026-06-16')
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const recentJobs = mockJobs
      .filter(j => {
        if (j.status !== 1) return false
        const pubDate = new Date(j.publishTime)
        return pubDate >= sevenDaysAgo && pubDate <= now
      })
      .sort((a, b) => new Date(b.publishTime) - new Date(a.publishTime))
    
    // 按日期分组统计
    const dailyCount = {}
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      dailyCount[key] = 0
    }
    recentJobs.forEach(j => {
      const key = j.publishTime
      if (dailyCount[key] !== undefined) dailyCount[key]++
    })
    
    const daily = Object.entries(dailyCount)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }))
    
    return {
      code: 200, message: 'success',
      data: { daily, total: recentJobs.length, list: recentJobs }
    }
  }

  // 管理端最近注册用户（最新6个）
  if (url.includes('/api/admin/stats/recent-users')) {
    const allUsers = [
      ...mockUsers.map(u => ({ ...u, userType: 'student' })),
      ...mockMerchants.map(m => ({ ...m, userType: 'merchant' }))
    ]
    const recent = allUsers
      .filter(u => u.createdAt)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6)
    return {
      code: 200, message: 'success',
      data: { list: recent, total: recent.length }
    }
  }

  // 管理端兼职列表（支持状态筛选）
  if (url.includes('/api/admin/jobs')) {
    const urlObj = new URL('http://localhost' + url)
    const keyword = urlObj.searchParams.get('keyword') || ''
    const status = urlObj.searchParams.get('status')
    const pageNum = parseInt(urlObj.searchParams.get('pageNum') || '1')
    const pageSize = parseInt(urlObj.searchParams.get('pageSize') || '10')

    let filtered = [...mockJobs]
    
    if (keyword) {
      const kw = keyword.toLowerCase()
      filtered = filtered.filter(j => j.title && j.title.toLowerCase().includes(kw))
    }
    if (status !== null && status !== undefined && status !== '') {
      filtered = filtered.filter(j => (j.status ?? 1) === parseInt(status))
    }
    
    const total = filtered.length
    const start = (pageNum - 1) * pageSize
    const list = filtered.slice(start, start + pageSize).map(j => ({
      ...j,
      merchantName: j.publisher,
      categoryName: j.type,
      salaryDisplay: j.salary,
      createdAt: j.publishTime
    }))

    return {
      code: 200, message: 'success',
      data: { list, total, pageNum, pageSize }
    }
  }

  // 管理端修改兼职状态
  if (url.match(/\/api\/admin\/job\/status\/\d+/)) {
    const urlObj = new URL('http://localhost' + url)
    const newStatus = parseInt(urlObj.searchParams.get('status') || '0')
    const reason = urlObj.searchParams.get('reason') || ''
    const id = parseInt(url.split('/')[5])
    const job = mockJobs.find(j => j.id === id)
    if (job) {
      job.status = newStatus
      if (reason) job.rejectReason = reason
    }
    return { code: 200, message: '状态更新成功', data: '状态更新成功' }
  }

  // 管理端删除兼职
  if (url.match(/\/api\/admin\/job\/\d+/) && !url.includes('/detail') && options.method === 'DELETE') {
    return { code: 200, message: '删除成功', data: null }
  }

  // 管理端更新用户状态
  if (url.match(/\/api\/admin\/user\/status\/\d+/)) {
    return { code: 200, message: '状态更新成功', data: '状态更新成功' }
  }

  // 管理端删除用户
  if (url.match(/\/api\/admin\/user\/\d+/) && options.method === 'DELETE') {
    return { code: 200, message: '删除成功', data: null }
  }

  // 管理端获取用户申请记录
  if (url.match(/\/api\/admin\/user\/\d+\/applications/)) {
    return { code: 200, message: 'success', data: { list: [], total: 0 } }
  }

  // 管理端获取商家发布的兼职
  if (url.match(/\/api\/admin\/user\/\d+\/jobs/)) {
    const merchantId = parseInt(url.split('/')[4])
    const jobs = mockJobs.filter(j => j.merchantId === merchantId).map(j => ({
      ...j,
      merchantName: j.publisher,
      categoryName: j.type,
      salaryDisplay: j.salary,
      createdAt: j.publishTime,
      createTime: j.publishTime
    }))
    return { code: 200, message: 'success', data: { list: jobs, total: jobs.length } }
  }

  // 管理端更新申请状态
  if (url.match(/\/api\/admin\/application\/status\/\d+/)) {
    return { code: 200, message: '状态更新成功', data: null }
  }

  // 管理端删除申请
  if (url.match(/\/api\/admin\/application\/\d+/) && options.method === 'DELETE') {
    return { code: 200, message: '删除成功', data: null }
  }

  // 管理端兼职详情
  if (url.match(/\/api\/admin\/job\/\d+\/detail/)) {
    const id = parseInt(url.split('/')[4])
    const job = mockJobs.find(j => j.id === id)
    if (job) {
      return { code: 200, message: 'success', data: {
        ...job,
        merchantName: job.publisher || job.merchantName,
        categoryName: job.type || job.categoryName,
        salaryDisplay: job.salary
      }}
    }
    return { code: 404, message: '兼职不存在' }
  }

  // 管理端投递申请列表（预约管理）
  if (url.match(/\/api\/admin\/applications(?:\?|$)/)) {
    const urlObj = new URL(url, 'http://localhost')
    const pageNum = parseInt(urlObj.searchParams.get('pageNum') || '1')
    const pageSize = parseInt(urlObj.searchParams.get('pageSize') || '10')
    const statusParam = urlObj.searchParams.get('status')

    let filtered = [...mockBookings]
    if (statusParam !== null) {
      filtered = filtered.filter(b => b.status === parseInt(statusParam))
    }

    // 按 id 倒序排序
    filtered.sort((a, b) => b.id - a.id)

    // 分页
    const total = filtered.length
    const start = (pageNum - 1) * pageSize
    const paged = filtered.slice(start, start + pageSize)

    // 填充学生姓名手机、转换字段名
    const list = paged.map(b => {
      const student = mockUsers.find(u => u.id === b.userId)
      return {
        id: b.id,
        jobId: b.jobId,
        studentId: b.userId,
        merchantId: b.merchantId,
        jobTitle: b.jobTitle || '',
        merchantName: b.merchantName || '',
        realName: student ? student.name : '',
        studentName: student ? student.name : '',
        phone: student ? student.phone : '',
        studentPhone: student ? student.phone : '',
        status: b.status,
        createdAt: b.createTime || b.createdAt
      }
    })

    return { code: 200, message: 'success', data: { list, total, pageNum, pageSize } }
  }

  // 管理端获取用户简历
  if (url.match(/\/api\/admin\/user\/\d+\/resume/)) {
    const userId = parseInt(url.split('/')[4])
    const student = mockUsers.find(u => u.id === userId)
    if (student) {
      return { code: 200, message: 'success', data: {
        realName: student.name,
        phone: student.phone,
        gender: 1,
        age: 22,
        school: '北京大学',
        major: '计算机科学',
        education: '本科',
        introduction: '勤奋好学，有责任心的在校学生。',
        experience: '曾在校学生会担任干事，参与组织多次大型活动。',
        skills: 'C++, Python, 办公软件'
      }}
    }
    return { code: 200, message: 'success', data: null }
  }

  if (url.includes('/api/reports') || url.includes('/api/report')) {
    // 公共举报列表
    return { code: 200, message: 'success', data: { list: [], total: 0, pageNum: 1, pageSize: 10 } }
  }

  // 默认返回
  return { code: 500, message: '未找到对应的Mock数据', data: {} }
}

// ============ 用户 API ============

export const userApi = {
  // 用户登录
  login(data) {
    return request('/api/user/login', {
      method: 'POST',
      body: JSON.stringify({
        username: data.username,
        password: data.password,
        userType: toBackendUserType(data.userType)
      })
    })
  },

  // 用户注册
  register(data) {
    return request('/api/user/register', {
      method: 'POST',
      body: JSON.stringify({
        username: data.username,
        password: data.password,
        phone: data.phone,
        realName: data.realName,
        userType: data.userType
      })
    })
  },

  // 获取当前用户信息
  getUserInfo() {
    return request('/api/user/info')
  },

  // 更新用户信息
  updateUser(data) {
    return request('/api/user/update', {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  },

  // 修改密码
  updatePassword(data) {
    return request('/api/user/password', {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }
}

// ============ 岗位 API ============

export const jobApi = {
  // 获取岗位列表
  getJobList(params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    if (params.categoryId) queryParams.append('categoryId', params.categoryId)
    if (params.keyword) queryParams.append('keyword', params.keyword)
    if (params.location) queryParams.append('location', params.location)
    if (params.minSalary) queryParams.append('salaryMin', params.minSalary)
    if (params.status !== undefined && params.status !== null) queryParams.append('status', params.status)
    
    return request(`/api/job/list?${queryParams.toString()}`)
  },

  // 获取岗位详情
  getJobDetail(id) {
    return request(`/api/job/${id}`)
  },

  // 发布岗位
  publishJob(data) {
    // 确保 salary 是数字类型
    const jobData = {
      ...data,
      salary: Number(data.salary) || 0
    }
    return request('/api/job/publish', {
      method: 'POST',
      body: JSON.stringify(jobData)
    })
  },

  // 更新岗位
  updateJob(data) {
    return request('/api/job/update', {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  },

  // 删除岗位
  deleteJob(id) {
    return request(`/api/job/delete/${id}`, {
      method: 'DELETE'
    })
  },

  // 获取我发布的岗位
  getMyJobs() {
    return request('/api/job/my')
  },

  // 获取热门岗位
  getHotJobs(limit = 5) {
    return request(`/api/job/hot?limit=${limit}`)
  },

  // 获取最新岗位
  getLatestJobs(limit = 10) {
    return request(`/api/job/latest?limit=${limit}`)
  }
}

// ============ 分类 API ============

export const categoryApi = {
  // 获取所有分类
  getCategories() {
    return request('/api/category/list')
  }
}

// ============ 投递 API ============

export const bookingApi = {
  // 投递岗位
  bookJob(data) {
    // 从 localStorage 获取用户信息
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
    return request('/api/application/apply', {
      method: 'POST',
      body: JSON.stringify({
        jobId: data.jobId,
        realName: userInfo.realName || userInfo.name || data.name,
        phone: userInfo.phone || data.phone,
        availableTime: data.availableTime || '',
        remark: data.remark || ''
      })
    })
  },

  // 获取我的投递记录
  getBookingList(params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    if (params.status !== undefined && params.status !== null) queryParams.append('status', params.status)
    
    return request(`/api/application/my?${queryParams.toString()}`)
  },

  // 获取商家收到的投递申请
  getReceivedApplications(params = {}) {
    const queryParams = new URLSearchParams()
    if (params.status !== undefined && params.status !== null) queryParams.append('status', params.status)
    
    return request(`/api/application/received?${queryParams.toString()}`)
  },

  // 取消投递
  cancelBooking(id, cancelReason = '') {
    const queryParams = new URLSearchParams()
    if (cancelReason) queryParams.append('cancelReason', cancelReason)
    const query = queryParams.toString()
    return request(`/api/application/cancel/${id}${query ? `?${query}` : ''}`, {
      method: 'DELETE'
    })
  },

  // 获取岗位投递列表（发布者查看）
  getJobApplications(jobId, params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    
    return request(`/api/application/job/${jobId}?${queryParams.toString()}`)
  },

  // 更新投递状态
  updateApplicationStatus(applicationId, status, remark = '') {
    const queryParams = new URLSearchParams()
    queryParams.append('status', status)
    if (remark) queryParams.append('remark', remark)
    return request(`/api/application/status/${applicationId}?${queryParams.toString()}`, {
      method: 'PUT'
    })
  }
}

// ============ 收藏 API ============

export const favoriteApi = {
  // 添加收藏
  addFavorite(jobId) {
    return request('/api/favorite/add', {
      method: 'POST',
      body: JSON.stringify({ jobId })
    })
  },

  // 取消收藏
  removeFavorite(jobId) {
    return request('/api/favorite/remove', {
      method: 'DELETE',
      body: JSON.stringify({ jobId })
    })
  },

  // 检查收藏状态
  checkFavorite(jobId) {
    return request(`/api/favorite/check?jobId=${jobId}`)
  },

  // 获取收藏列表
  getFavoriteList(params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    
    return request(`/api/favorite/my?${queryParams.toString()}`)
  }
}

// ============ 简历 API ============

export const resumeApi = {
  // 获取我的简历
  getMyResume() {
    return request('/api/resume/my')
  },

  // 保存简历
  saveResume(data) {
    return request('/api/resume/save', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  // 获取公开简历列表（商家查看申请时使用）
  getPublicResumes() {
    return request('/api/resume/public')
  },

  // 删除简历
  deleteResume(id) {
    return request(`/api/resume/delete/${id}`, {
      method: 'DELETE'
    })
  }
}

// ============ 管理端统计 API ============

export const adminApi = {
  // 获取仪表盘统计数据
  getDashboardStats() {
    return request('/api/admin/stats/dashboard')
  },

  // 获取近七日发布量统计
  getRecentJobs() {
    return request('/api/admin/stats/recent-jobs')
  },

  // 获取最近注册用户（最新6个）
  getRecentUsers() {
    return request('/api/admin/stats/recent-users')
  },

  // 获取用户列表
  getUsers(params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    if (params.keyword) queryParams.append('keyword', params.keyword)
    if (params.userType !== undefined) queryParams.append('userType', params.userType)
    if (params.status !== undefined) queryParams.append('status', params.status)
    return request(`/api/admin/users?${queryParams.toString()}`)
  },

  // 获取兼职列表
  getJobs(params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    if (params.keyword) queryParams.append('keyword', params.keyword)
    if (params.status !== undefined) queryParams.append('status', params.status)
    if (params.category) queryParams.append('category', params.category)
    return request(`/api/admin/jobs?${queryParams.toString()}`)
  },

  // 获取投递申请列表
  getApplications(params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    if (params.status !== undefined) queryParams.append('status', params.status)
    return request(`/api/admin/applications?${queryParams.toString()}`)
  },

  // 更新用户状态
  updateUserStatus(id, status) {
    return request(`/api/admin/user/status/${id}?status=${status}`, {
      method: 'PUT'
    })
  },

  // 删除用户
  deleteUser(id) {
    return request(`/api/admin/user/${id}`, {
      method: 'DELETE'
    })
  },

  // 更新兼职状态
  updateJobStatus(id, status) {
    return request(`/api/admin/job/status/${id}?status=${status}`, {
      method: 'PUT'
    })
  },

  // 更新兼职状态（带拒绝原因）
  updateJobStatusWithReason(id, status, reason) {
    const queryParams = new URLSearchParams()
    queryParams.append('status', status)
    if (reason) queryParams.append('reason', reason)
    return request(`/api/admin/job/status/${id}?${queryParams.toString()}`, {
      method: 'PUT'
    })
  },

  // 删除兼职
  deleteJob(id) {
    return request(`/api/admin/job/${id}`, {
      method: 'DELETE'
    })
  },

  // 更新申请状态
  updateApplicationStatus(id, status) {
    return request(`/api/admin/application/status/${id}?status=${status}`, {
      method: 'PUT'
    })
  },

  // 删除申请
  deleteApplication(id) {
    return request(`/api/admin/application/${id}`, {
      method: 'DELETE'
    })
  },

  // 获取举报列表
  getReports(params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    if (params.keyword) queryParams.append('keyword', params.keyword)
    if (params.reporterType) queryParams.append('reporterType', params.reporterType)
    if (params.reportedType) queryParams.append('reportedType', params.reportedType)
    if (params.status !== undefined && params.status !== null && params.status !== '') queryParams.append('status', params.status)
    return request(`/api/admin/reports?${queryParams.toString()}`)
  },

  // 获取举报详情
  getReportDetail(id) {
    return request(`/api/admin/report/${id}`)
  },

  // 更新举报状态
  updateReportStatus(id, status, handleRemark, handleUserId) {
    const queryParams = new URLSearchParams()
    queryParams.append('status', status)
    if (handleRemark) queryParams.append('handleRemark', handleRemark)
    if (handleUserId) queryParams.append('handleUserId', handleUserId)
    return request(`/api/admin/report/status/${id}?${queryParams.toString()}`, {
      method: 'PUT'
    })
  },

  // 删除举报
  deleteReport(id) {
    return request(`/api/admin/report/${id}`, {
      method: 'DELETE'
    })
  },

  // ============ 提交举报 API ============

  // 提交举报
  submitReport(data) {
    return request('/api/report', {
      method: 'POST',
      body: JSON.stringify({
        reporterId: data.reporterId,
        reporterType: data.reporterType,
        reportedType: data.targetType,
        reportedUserId: data.targetId,
        reportType: data.reason,
        content: data.description,
        evidence: data.evidence
      })
    })
  },

  // ============ 用户详情 API ============

  // 获取用户简历
  getUserResume(userId) {
    return request(`/api/admin/user/${userId}/resume`)
  },

  // 获取用户的申请记录
  getUserApplications(userId, params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    if (params.status !== undefined && params.status !== null) queryParams.append('status', params.status)
    return request(`/api/admin/user/${userId}/applications?${queryParams.toString()}`)
  },

  // 获取商家发布的兼职
  getMerchantJobs(merchantId) {
    return request(`/api/admin/user/${merchantId}/jobs`)
  },

  // ============ 轮播图管理 API ============

  // 获取轮播图列表
  getCarousels(params = {}) {
    const queryParams = new URLSearchParams()
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 100)
    if (params.keyword) queryParams.append('keyword', params.keyword)
    if (params.status !== undefined) queryParams.append('status', params.status)
    return request(`/api/admin/carousels?${queryParams.toString()}`)
  },

  // 添加轮播图
  addCarousel(data) {
    return request('/api/admin/carousel', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  // 更新轮播图
  updateCarousel(id, data) {
    return request(`/api/admin/carousel/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  },

  // 更新轮播图状态
  updateCarouselStatus(id, status) {
    return request(`/api/admin/carousel/status/${id}?status=${status}`, {
      method: 'PUT'
    })
  },

  // 删除轮播图
  deleteCarousel(id) {
    return request(`/api/admin/carousel/${id}`, {
      method: 'DELETE'
    })
  },

  // ============ 兼职详情 API ============

  // 获取兼职详情
  getJobDetail(jobId) {
    return request(`/api/admin/job/${jobId}/detail`)
  }
}

// ============ 轮播图 API（学生端）===========

export const carouselApi = {
  // 获取启用的轮播图列表
  getCarousels() {
    return request('/api/carousel/list')
  }
}

// ============ 举报 API ============

export const reportApi = {
  // 提交举报
  submitReport(data) {
    return request('/api/report', {
      method: 'POST',
      body: JSON.stringify({
        reporterId: data.reporterId,
        reporterType: data.reporterType,
        reportedType: data.targetType,
        reportedUserId: data.targetId,
        reportType: data.reason,
        content: data.description,
        evidence: data.evidence
      })
    })
  },

  // 获取我的举报列表
  getMyReports(params = {}) {
    const queryParams = new URLSearchParams()
    if (params.reporterId) queryParams.append('reporterId', params.reporterId)
    queryParams.append('pageNum', params.pageNum || 1)
    queryParams.append('pageSize', params.pageSize || 10)
    return request(`/api/report/my?${queryParams.toString()}`)
  }
}
