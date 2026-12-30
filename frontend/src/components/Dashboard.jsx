import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import API_URL from '../config/api'
import Sidebar from './Sidebar'
import './Dashboard.css'
import backgroundVideo from '../assets/background.mp4'

const Dashboard = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [habits, setHabits] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [showAddHabit, setShowAddHabit] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [motivationalQuote, setMotivationalQuote] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 1024)
  const [activeSection, setActiveSection] = useState('dashboard')
  const [activeCategory, setActiveCategory] = useState('all')
  const [editingHabit, setEditingHabit] = useState(null)
  const [showEditHabit, setShowEditHabit] = useState(false)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [calendarView, setCalendarView] = useState('month') // month, week, day
  const [calendarHabits, setCalendarHabits] = useState({})
  const [showHabitDetails, setShowHabitDetails] = useState(false)
  const [selectedDateHabits, setSelectedDateHabits] = useState([])
  const [calendarAnimating, setCalendarAnimating] = useState(false)
  const [goals, setGoals] = useState([])
  const [goalAnalytics, setGoalAnalytics] = useState(null)
  const [showAddGoal, setShowAddGoal] = useState(false)
  // const [showEditGoal, setShowEditGoal] = useState(false) // Removed - Edit functionality disabled
  // const [editingGoal, setEditingGoal] = useState(null) // Removed - Edit functionality disabled
  const [showProgressModal, setShowProgressModal] = useState(false)
  const [progressGoal, setProgressGoal] = useState(null)
  const [activeGoalCategory, setActiveGoalCategory] = useState('all')
  const [activeGoalStatus, setActiveGoalStatus] = useState('all')
  const [streakNotifications, setStreakNotifications] = useState([])
  const [showStreakNotification, setShowStreakNotification] = useState(false)
  const [reminderNotifications, setReminderNotifications] = useState([])
  const [showReminderNotification, setShowReminderNotification] = useState(false)
  const [notificationPermission, setNotificationPermission] = useState('default')
  const [notificationAudio, setNotificationAudio] = useState(null)
  
  // Ref to store beep interval for proper cleanup
  const beepIntervalRef = useRef(null)
  
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: 'personal',
    priority: 'medium',
    targetValue: '',
    targetDate: '',
    relatedHabits: [],
    milestones: []
  })
  const [progressUpdate, setProgressUpdate] = useState({
    value: '',
    notes: ''
  })
  const [rewards, setRewards] = useState([])
  const [journalEntries, setJournalEntries] = useState([])
  const [journalAnalytics, setJournalAnalytics] = useState(null)
  const [showAddJournal, setShowAddJournal] = useState(false)
  const [showEditJournal, setShowEditJournal] = useState(false)
  const [showViewJournal, setShowViewJournal] = useState(false)
  const [editingJournal, setEditingJournal] = useState(null)
  const [journalPagination, setJournalPagination] = useState({ current: 1, pages: 1, total: 0 })
  const [journalFilters, setJournalFilters] = useState({ mood: 'all', tag: '', page: 1 })
  const [activeVideoCategory, setActiveVideoCategory] = useState('all')
  const [newJournal, setNewJournal] = useState({
    title: '',
    content: '',
    mood: 'neutral',
    goalReflections: [],
    challenges: [''],
    achievements: [''],
    tomorrowGoals: ['']
  })
  const [newHabit, setNewHabit] = useState({ 
    name: '', 
    description: '', 
    frequency: 'daily',
    category: 'personal',
    reminderTime: '',
    priority: 'medium'
  })

  // Settings state
  const [userSettings, setUserSettings] = useState({
    notifications: {
      email: true,
      push: true,
      habitReminders: true,
      goalDeadlines: true,
      weeklyReports: true,
      achievements: true,
      streakMilestones: true
    },
    privacy: {
      profileVisibility: 'private',
      shareProgress: false,
      allowFriendRequests: true,
      showOnlineStatus: false
    },
    preferences: {
      theme: 'dark',
      language: 'en',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      weekStartsOn: 'monday'
    },
    account: {
      twoFactorEnabled: false,
      emailVerified: true,
      phoneVerified: false
    }
  })
  const [showProfileEdit, setShowProfileEdit] = useState(false)
  const [showPasswordChange, setShowPasswordChange] = useState(false)
  const [showDeleteAccount, setShowDeleteAccount] = useState(false)
  const [profileData, setProfileData] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    bio: '',
    avatar: '',
    phone: '',
    location: '',
    website: '',
    birthDate: ''
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [deleteAccountData, setDeleteAccountData] = useState({
    password: '',
    confirmation: ''
  })
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)

  const [dailyAnalytics, setDailyAnalytics] = useState({
    completed: 0,
    pending: 0,
    total: 0,
    percentage: 0
  })
  const [weeklyChartData, setWeeklyChartData] = useState([])
  const [monthlyChartData, setMonthlyChartData] = useState([])
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState('month')
  const [realTimeStats, setRealTimeStats] = useState({
    todayProgress: 0,
    weeklyAverage: 0,
    monthlyTrend: 0,
    bestPerformanceDay: '',
    currentStreak: 0,
    longestStreak: 0
  })

  const quotes = [
    "The secret of getting ahead is getting started. - Mark Twain",
    "Success is the sum of small efforts repeated day in and day out. - Robert Collier",
    "We are what we repeatedly do. Excellence, then, is not an act, but a habit. - Aristotle"
  ]

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          setNotificationPermission(permission)
        })
      } else {
        setNotificationPermission(Notification.permission)
      }
    }
  }, [])

  // Check for habit reminders every minute
  useEffect(() => {
    if (!user || !habits || habits.length === 0) {
      console.log('⏰ Reminder check skipped:', { user: !!user, habits: habits?.length || 0 })
      return
    }

    const checkReminders = () => {
      const now = new Date()
      const currentHour = now.getHours().toString().padStart(2, '0')
      const currentMinute = now.getMinutes().toString().padStart(2, '0')
      const currentTime = `${currentHour}:${currentMinute}`
      const today = now.toDateString()

      console.log('⏰ Checking reminders at:', currentTime)

      // Check each habit for reminder time
      habits.forEach(habit => {
        if (!habit.reminderTime) return

        // Extract HH:MM from reminder time
        const reminderTime = habit.reminderTime.substring(0, 5)
        
        console.log(`Checking habit "${habit.name}": reminder=${reminderTime}, current=${currentTime}`)
        
        // Check if reminder time matches current time
        if (reminderTime === currentTime) {
          console.log(`✅ Reminder time matched for: ${habit.name}`)
          
          // Check if already completed today
          const completedToday = habit.completions?.some(completion => 
            new Date(completion.date).toDateString() === today
          )

          console.log(`Completed today: ${completedToday}`)

          if (!completedToday) {
            console.log(`🔔 Triggering reminder for: ${habit.name}`)
            
            // Show browser notification
            showBrowserNotification(
              '⏰ Habit Reminder',
              `Time to complete: ${habit.name}`,
              '🔔'
            )

            // ✅ Play notification sound when reminder popup shows
            playNotificationSound()

            // Show popup modal
            setReminderNotifications(prev => {
              const newNotifications = [...prev, {
                id: habit._id,
                name: habit.name,
                description: habit.description,
                category: habit.category,
                reminderTime: habit.reminderTime,
                timestamp: new Date().toISOString()
              }]
              console.log('📋 Reminder notifications updated:', newNotifications)
              return newNotifications
            })
            
            setShowReminderNotification(true)
            console.log('✅ Reminder popup shown with sound')

            // Auto-hide after 30 seconds
            setTimeout(() => {
              console.log('⏰ Auto-hiding reminder after 30 seconds')
              setShowReminderNotification(false)
              stopNotificationSound()
            }, 30000)
          } else {
            console.log(`⏭️ Skipping reminder - already completed today`)
          }
        }
      })
    }

    // Check immediately
    console.log('🚀 Starting reminder checker...')
    checkReminders()

    // Then check every minute
    const interval = setInterval(checkReminders, 60000)

    return () => {
      console.log('🛑 Stopping reminder checker')
      clearInterval(interval)
    }
  }, [user, habits, notificationPermission])

  // Cleanup when notification is closed - stop sound
  useEffect(() => {
    if (!showReminderNotification) {
      // Stop sound when notification is closed
      console.log('Reminder notification closed - stopping sound')
      stopNotificationSound()
    }
  }, [showReminderNotification])

  // Cleanup audio on component unmount
  useEffect(() => {
    return () => {
      // Clear beep interval
      if (beepIntervalRef.current) {
        clearInterval(beepIntervalRef.current)
        beepIntervalRef.current = null
      }
      
      // Stop any playing audio when component unmounts
      if (notificationAudio) {
        if (typeof notificationAudio.pause === 'function') {
          notificationAudio.pause()
        }
        if (!notificationAudio.isBeep) {
          notificationAudio.currentTime = 0
          notificationAudio.loop = false
        }
      }
    }
  }, [notificationAudio])

  // Play notification sound
  const playNotificationSound = () => {
    try {
      console.log('🔊 Attempting to play notification sound...')
      
      // Stop any existing audio first
      if (notificationAudio) {
        console.log('Stopping existing audio before playing new...')
        stopNotificationSound()
      }

      const audio = new Audio('/notification.mp3')
      audio.loop = true // Loop the sound continuously
      audio.volume = 0.5 // Set volume to 50%
      audio.isBeep = false // Mark as real audio file
      
      console.log('Audio object created with loop=true, volume=0.5')
      console.log('Audio element:', audio)
      
      // Set audio in state immediately
      setNotificationAudio(audio)
      
      // Play the audio
      audio.play()
        .then(() => {
          console.log('✅ Audio playing successfully in loop!')
          console.log('Audio loop status:', audio.loop)
        })
        .catch((error) => {
          console.log('⚠️ Audio play failed:', error.message)
          console.log('Trying fallback beep sound...')
          // Fallback: Create looping beep sound
          createLoopingBeep()
        })
    } catch (error) {
      console.log('❌ Could not play notification sound:', error)
    }
  }

  // Create looping beep sound as fallback
  const createLoopingBeep = () => {
    try {
      console.log('🔊 Creating fallback beep sound...')
      
      // Clear any existing beep interval first
      if (beepIntervalRef.current) {
        console.log('Clearing existing beep interval...')
        clearInterval(beepIntervalRef.current)
        beepIntervalRef.current = null
      }
      
      const context = new (window.AudioContext || window.webkitAudioContext)()
      
      // Create a looping beep
      const playBeep = () => {
        try {
          const oscillator = context.createOscillator()
          const gainNode = context.createGain()
          
          oscillator.connect(gainNode)
          gainNode.connect(context.destination)
          
          oscillator.frequency.value = 800
          oscillator.type = 'sine'
          
          gainNode.gain.setValueAtTime(0.3, context.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5)
          
          oscillator.start(context.currentTime)
          oscillator.stop(context.currentTime + 0.5)
        } catch (err) {
          console.log('Beep play error:', err)
        }
      }
      
      // Play beep immediately
      playBeep()
      console.log('✅ First beep played')
      
      // Create interval for looping beep (every 1 second)
      beepIntervalRef.current = setInterval(() => {
        playBeep()
        console.log('🔊 Beep...')
      }, 1000) // Beep every second
      
      // Store a dummy audio object with pause method that clears the interval
      setNotificationAudio({ 
        pause: () => {
          console.log('🔇 Clearing beep interval from pause()')
          if (beepIntervalRef.current) {
            clearInterval(beepIntervalRef.current)
            beepIntervalRef.current = null
          }
        },
        currentTime: 0,
        loop: false,
        isBeep: true
      })
      
      console.log('✅ Fallback beep loop started')
      
    } catch (error) {
      console.log('❌ Fallback beep failed:', error)
    }
  }

  // Stop notification sound
  const stopNotificationSound = () => {
    console.log('🔇 Stopping notification sound...')
    
    try {
      // Clear beep interval if exists
      if (beepIntervalRef.current) {
        console.log('✅ Clearing beep interval from ref...')
        clearInterval(beepIntervalRef.current)
        beepIntervalRef.current = null
      }
      
      if (notificationAudio) {
        console.log('Audio object exists, type:', typeof notificationAudio)
        
        try {
          // For real audio elements
          if (notificationAudio instanceof HTMLAudioElement) {
            console.log('Stopping HTMLAudioElement...')
            notificationAudio.pause()
            notificationAudio.currentTime = 0
            notificationAudio.loop = false
            notificationAudio.src = ''
            console.log('✅ Audio element stopped')
          }
          // For beep audio (custom object)
          else if (notificationAudio.isBeep) {
            console.log('Stopping beep audio...')
            if (typeof notificationAudio.pause === 'function') {
              notificationAudio.pause()
            }
            console.log('✅ Beep audio stopped')
          }
          // Fallback
          else {
            console.log('Stopping unknown audio type...')
            if (typeof notificationAudio.pause === 'function') {
              notificationAudio.pause()
            }
            console.log('✅ Unknown audio stopped')
          }
        } catch (audioError) {
          console.log('⚠️ Error stopping audio:', audioError.message)
        }
        
        setNotificationAudio(null)
        console.log('✅ Audio state cleared')
      } else {
        console.log('⚠️ No audio to stop')
      }
      
      console.log('🔇 stopNotificationSound completed successfully')
    } catch (error) {
      console.error('❌ Error in stopNotificationSound:', error)
      // Clear state anyway
      setNotificationAudio(null)
      if (beepIntervalRef.current) {
        clearInterval(beepIntervalRef.current)
        beepIntervalRef.current = null
      }
    }
  }

  // Show browser notification
  const showBrowserNotification = (title, body, icon = '🔔') => {
    if (notificationPermission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/vite.svg',
          badge: '/vite.svg',
          tag: 'habit-reminder',
          requireInteraction: false,
          silent: true  // ✅ Silent notification (no sound)
        })
        // ❌ Sound removed - no playNotificationSound() call
      } catch (error) {
        console.log('Could not show browser notification:', error)
      }
    }
  }
  const fetchHabits = async (category = 'all') => {
    try {
      const token = localStorage.getItem('accessToken')
      const params = new URLSearchParams()
      if (category !== 'all') {
        params.append('category', category)
      }
      
      const response = await axios.get(`http://localhost:5000/api/habits?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      const fetchedHabits = response.data.habits
      
      // Check for broken streaks and show notifications
      const brokenStreaks = fetchedHabits.filter(habit => 
        habit.streakStatus && habit.streakStatus.isBroken && habit.lastStreakValue > 0
      )
      
      if (brokenStreaks.length > 0) {
        const notifications = brokenStreaks.map(habit => ({
          id: habit._id,
          habitName: habit.name,
          message: habit.streakStatus.message,
          previousStreak: habit.lastStreakValue,
          daysSince: habit.streakStatus.daysSinceLastCompletion
        }))
        
        setStreakNotifications(notifications)
        setShowStreakNotification(true)
        
        // Auto-hide notification after 10 seconds
        setTimeout(() => {
          setShowStreakNotification(false)
        }, 10000)
      }
      
      setHabits(fetchedHabits)
    } catch (error) {
      console.error('Error fetching habits:', error)
    }
  }

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await axios.get('http://localhost:5000/api/habits/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setAnalytics(response.data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    }
  }

  // Calculate real-time analytics data
  const calculateRealTimeAnalytics = () => {
    if (!habits || habits.length === 0) return

    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    
    // Daily analytics
    const todayHabits = getHabitsForToday(today)
    const completedToday = getCompletedHabitsForToday(today)
    const dailyProgress = todayHabits.length > 0 ? Math.round((completedToday.length / todayHabits.length) * 100) : 0
    
    setDailyAnalytics({
      completed: completedToday.length,
      pending: todayHabits.length - completedToday.length,
      total: todayHabits.length,
      percentage: dailyProgress
    })

    // Weekly analytics
    const weeklyData = []
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      
      const dayHabits = getHabitsForToday(date)
      const dayCompleted = getCompletedHabitsForToday(date)
      const dayPercentage = dayHabits.length > 0 ? Math.round((dayCompleted.length / dayHabits.length) * 100) : 0
      
      weeklyData.push({
        day: weekDays[date.getDay() === 0 ? 6 : date.getDay() - 1],
        date: date.toISOString().split('T')[0],
        completed: dayCompleted.length,
        total: dayHabits.length,
        percentage: dayPercentage
      })
    }
    setWeeklyChartData(weeklyData)

    // Monthly analytics
    const monthlyData = []
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
    
    for (let day = 1; day <= Math.min(daysInMonth, today.getDate()); day++) {
      const date = new Date(today.getFullYear(), today.getMonth(), day)
      const dayHabits = getHabitsForToday(date)
      const dayCompleted = getCompletedHabitsForToday(date)
      const dayPercentage = dayHabits.length > 0 ? Math.round((dayCompleted.length / dayHabits.length) * 100) : 0
      
      monthlyData.push({
        day: day,
        date: date.toISOString().split('T')[0],
        completed: dayCompleted.length,
        total: dayHabits.length,
        percentage: dayPercentage
      })
    }
    setMonthlyChartData(monthlyData)

    // Real-time stats
    const weeklyAverage = weeklyData.reduce((sum, day) => sum + day.percentage, 0) / weeklyData.length
    const monthlyTrend = monthlyData.length > 1 ? 
      monthlyData[monthlyData.length - 1].percentage - monthlyData[0].percentage : 0
    
    const bestDay = weeklyData.reduce((best, day) => 
      day.percentage > best.percentage ? day : best, weeklyData[0])
    
    const streakStats = calculateStreakStats()
    
    setRealTimeStats({
      todayProgress: dailyProgress,
      weeklyAverage: Math.round(weeklyAverage),
      monthlyTrend: Math.round(monthlyTrend),
      bestPerformanceDay: bestDay?.day || 'N/A',
      currentStreak: streakStats.totalStreaks,
      longestStreak: streakStats.bestStreak
    })

    // Update calendar habits data
    updateCalendarHabits()
  }

  // Penalty System - Deduct points for broken streaks
  const calculateStreakPenalties = () => {
    if (!habits || habits.length === 0) return []

    const penalties = []
    const now = new Date()
    
    habits.forEach(habit => {
      if (habit.streakStatus && habit.streakStatus.isBroken && habit.lastStreakValue > 0) {
        const daysSinceBreak = habit.streakStatus.daysSinceLastCompletion || 1
        const streakLength = habit.lastStreakValue
        
        // Calculate penalty based on streak length and days since break
        let penaltyPoints = 0
        let penaltyDescription = ''
        let penaltySeverity = 'minor'
        
        if (streakLength >= 30) {
          penaltyPoints = Math.min(streakLength * 2, 100) // Max 100 points for long streaks
          penaltyDescription = `Lost ${streakLength}-day streak on "${habit.name}". Major penalty for breaking a long streak.`
          penaltySeverity = 'major'
        } else if (streakLength >= 14) {
          penaltyPoints = Math.min(streakLength * 1.5, 50) // Max 50 points for medium streaks
          penaltyDescription = `Lost ${streakLength}-day streak on "${habit.name}". Moderate penalty for breaking streak.`
          penaltySeverity = 'moderate'
        } else if (streakLength >= 7) {
          penaltyPoints = Math.min(streakLength * 1, 25) // Max 25 points for short streaks
          penaltyDescription = `Lost ${streakLength}-day streak on "${habit.name}". Minor penalty for breaking streak.`
          penaltySeverity = 'minor'
        }
        
        // Additional penalty for longer maintenance failure
        if (daysSinceBreak > 3) {
          const maintenancePenalty = Math.min(daysSinceBreak * 2, 20)
          penaltyPoints += maintenancePenalty
          penaltyDescription += ` Additional ${maintenancePenalty} points deducted for ${daysSinceBreak} days without maintenance.`
        }
        
        if (penaltyPoints > 0) {
          penalties.push({
            id: `penalty-${habit._id}`,
            habitId: habit._id,
            habitName: habit.name,
            title: '⚠️ Streak Maintenance Penalty',
            description: penaltyDescription,
            category: 'penalty',
            pointsDeducted: penaltyPoints,
            streakLength: streakLength,
            daysSinceBreak: daysSinceBreak,
            penaltyDate: now,
            severity: penaltySeverity,
            icon: '⚠️',
            color: penaltySeverity === 'major' ? '#ef4444' : penaltySeverity === 'moderate' ? '#f59e0b' : '#6b7280'
          })
        }
      }
    })
    
    return penalties
  }

  // Automatic Rewards System - Based on Performance
  const calculateAutomaticRewards = () => {
    if (!habits || habits.length === 0) return []

    const rewards = []
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    
    // Calculate this month's performance
    const thisMonthStart = new Date(currentYear, currentMonth, 1)
    const thisMonthEnd = new Date(currentYear, currentMonth + 1, 0)
    
    // Calculate last month's performance
    const lastMonthStart = new Date(currentYear, currentMonth - 1, 1)
    const lastMonthEnd = new Date(currentYear, currentMonth, 0)
    
    // Get habit completions for this month
    const thisMonthCompletions = habits.reduce((total, habit) => {
      return total + (habit.completions?.filter(completion => {
        const completionDate = new Date(completion.date)
        return completionDate >= thisMonthStart && completionDate <= thisMonthEnd
      }).length || 0)
    }, 0)
    
    // Get habit completions for last month
    const lastMonthCompletions = habits.reduce((total, habit) => {
      return total + (habit.completions?.filter(completion => {
        const completionDate = new Date(completion.date)
        return completionDate >= lastMonthStart && completionDate <= lastMonthEnd
      }).length || 0)
    }, 0)
    
    // Calculate streaks
    const activeStreaks = habits.filter(h => (h.streak || 0) > 0).length
    const totalStreakDays = habits.reduce((sum, h) => sum + (h.streak || 0), 0)
    const longestStreak = Math.max(...habits.map(h => h.streak || 0), 0)
    
    // Calculate completion rates
    const thisMonthRate = habits.length > 0 ? Math.round((thisMonthCompletions / (habits.length * now.getDate())) * 100) : 0
    const lastMonthRate = habits.length > 0 ? Math.round((lastMonthCompletions / (habits.length * lastMonthEnd.getDate())) * 100) : 0
    
    // Perfect Month Reward
    if (lastMonthRate >= 95) {
      rewards.push({
        id: 'perfect-month',
        title: '🏆 Perfect Month Champion',
        description: `Incredible! You achieved ${lastMonthRate}% completion rate last month. You're a true habit master!`,
        category: 'achievement',
        pointsEarned: 500,
        earnedDate: lastMonthEnd,
        rarity: 'legendary',
        icon: '🏆',
        color: '#ffd700'
      })
    }
    
    // Excellent Month Reward
    else if (lastMonthRate >= 80) {
      rewards.push({
        id: 'excellent-month',
        title: '⭐ Excellent Performance',
        description: `Outstanding work! You achieved ${lastMonthRate}% completion rate last month. Keep up the great work!`,
        category: 'achievement',
        pointsEarned: 300,
        earnedDate: lastMonthEnd,
        rarity: 'epic',
        icon: '⭐',
        color: '#8b5cf6'
      })
    }
    
    // Good Month Reward
    else if (lastMonthRate >= 60) {
      rewards.push({
        id: 'good-month',
        title: '👍 Solid Progress',
        description: `Good job! You achieved ${lastMonthRate}% completion rate last month. You're building great habits!`,
        category: 'achievement',
        pointsEarned: 150,
        earnedDate: lastMonthEnd,
        rarity: 'rare',
        icon: '👍',
        color: '#3b82f6'
      })
    }
    
    // Streak Master Rewards
    if (longestStreak >= 30) {
      rewards.push({
        id: 'streak-master-30',
        title: '🔥 Streak Master',
        description: `Amazing! You've maintained a ${longestStreak}-day streak. Your consistency is inspiring!`,
        category: 'streak',
        pointsEarned: 400,
        earnedDate: now,
        rarity: 'legendary',
        icon: '🔥',
        color: '#ef4444'
      })
    } else if (longestStreak >= 14) {
      rewards.push({
        id: 'streak-warrior-14',
        title: '💪 Streak Warrior',
        description: `Excellent! You've built a ${longestStreak}-day streak. You're developing real discipline!`,
        category: 'streak',
        pointsEarned: 200,
        earnedDate: now,
        rarity: 'epic',
        icon: '💪',
        color: '#f59e0b'
      })
    } else if (longestStreak >= 7) {
      rewards.push({
        id: 'streak-builder-7',
        title: '🌟 Streak Builder',
        description: `Great start! You've achieved a ${longestStreak}-day streak. Keep the momentum going!`,
        category: 'streak',
        pointsEarned: 100,
        earnedDate: now,
        rarity: 'rare',
        icon: '🌟',
        color: '#10b981'
      })
    }
    
    // Consistency Rewards
    if (activeStreaks >= habits.length && habits.length >= 3) {
      rewards.push({
        id: 'perfect-consistency',
        title: '💎 Perfect Consistency',
        description: `Incredible! You have active streaks on ALL your habits. You're a consistency champion!`,
        category: 'consistency',
        pointsEarned: 350,
        earnedDate: now,
        rarity: 'legendary',
        icon: '💎',
        color: '#06b6d4'
      })
    } else if (activeStreaks >= Math.ceil(habits.length * 0.8)) {
      rewards.push({
        id: 'high-consistency',
        title: '🎯 High Consistency',
        description: `Excellent! You have active streaks on ${activeStreaks} out of ${habits.length} habits. Great discipline!`,
        category: 'consistency',
        pointsEarned: 200,
        earnedDate: now,
        rarity: 'epic',
        icon: '🎯',
        color: '#8b5cf6'
      })
    }
    
    // Improvement Rewards
    if (thisMonthRate > lastMonthRate && lastMonthRate > 0) {
      const improvement = thisMonthRate - lastMonthRate
      if (improvement >= 20) {
        rewards.push({
          id: 'major-improvement',
          title: '🚀 Major Improvement',
          description: `Wow! You improved by ${improvement}% this month. Your dedication is paying off!`,
          category: 'improvement',
          pointsEarned: 250,
          earnedDate: now,
          rarity: 'epic',
          icon: '🚀',
          color: '#22c55e'
        })
      } else if (improvement >= 10) {
        rewards.push({
          id: 'good-improvement',
          title: '📈 Steady Improvement',
          description: `Great progress! You improved by ${improvement}% this month. Keep climbing!`,
          category: 'improvement',
          pointsEarned: 150,
          earnedDate: now,
          rarity: 'rare',
          icon: '📈',
          color: '#3b82f6'
        })
      }
    }
    
    // Milestone Rewards
    if (thisMonthCompletions >= 100) {
      rewards.push({
        id: 'century-club',
        title: '💯 Century Club',
        description: `Incredible! You've completed ${thisMonthCompletions} habits this month. You're in the century club!`,
        category: 'milestone',
        pointsEarned: 300,
        earnedDate: now,
        rarity: 'legendary',
        icon: '💯',
        color: '#fbbf24'
      })
    } else if (thisMonthCompletions >= 50) {
      rewards.push({
        id: 'half-century',
        title: '🎖️ Half Century Hero',
        description: `Excellent! You've completed ${thisMonthCompletions} habits this month. You're a habit hero!`,
        category: 'milestone',
        pointsEarned: 150,
        earnedDate: now,
        rarity: 'epic',
        icon: '🎖️',
        color: '#8b5cf6'
      })
    }
    
    return rewards // Show all rewards (no limit)
  }

  const getRewardRarityColor = (rarity) => {
    const colors = {
      common: '#6b7280',
      rare: '#3b82f6',
      epic: '#8b5cf6',
      legendary: '#fbbf24'
    }
    return colors[rarity] || colors.common
  }

  const getRewardCategoryIcon = (category) => {
    const icons = {
      achievement: 'fa-trophy',
      streak: 'fa-fire',
      consistency: 'fa-target',
      improvement: 'fa-chart-line',
      milestone: 'fa-medal',
      penalty: 'fa-exclamation-triangle'
    }
    return icons[category] || 'fa-gift'
  }

  // Journal Helper Functions
  const getMoodIcon = (mood) => {
    const icons = {
      excellent: 'fa-grin-beam',
      good: 'fa-smile',
      neutral: 'fa-meh',
      bad: 'fa-frown',
      terrible: 'fa-sad-tear'
    }
    return icons[mood] || 'fa-meh'
  }

  const getWordCount = (text) => {
    if (!text) return 0
    return text.trim().split(/\s+/).filter(word => word.length > 0).length
  }

  const getFilteredJournalEntries = () => {
    let filtered = [...journalEntries]

    // Filter by mood (only if not 'all')
    if (journalFilters.mood && journalFilters.mood !== 'all') {
      filtered = filtered.filter(entry => entry.mood === journalFilters.mood)
    }

    // Filter by search term
    if (journalFilters.tag) {
      const searchTerm = journalFilters.tag.toLowerCase()
      filtered = filtered.filter(entry => 
        entry.title.toLowerCase().includes(searchTerm) ||
        entry.content.toLowerCase().includes(searchTerm) ||
        (entry.tags && entry.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
      )
    }

    // Sort entries
    const sortBy = journalFilters.sortBy || 'newest'
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt)
        case 'mood':
          const moodOrder = { terrible: 0, bad: 1, neutral: 2, good: 3, excellent: 4 }
          return (moodOrder[b.mood] || 2) - (moodOrder[a.mood] || 2)
        case 'wordCount':
          return getWordCount(b.content) - getWordCount(a.content)
        case 'newest':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt)
      }
    })

    return filtered
  }

  // Video Tutorials Data - Only verified available videos
  const videoTutorials = [
    {
      id: 1,
      title: "Atomic Habits - How to Build Good Habits",
      description: "James Clear explains the science of habit formation and how tiny changes lead to remarkable results.",
      embedUrl: "https://www.youtube.com/embed/U_nzqnXWvSo",
      duration: "12:45",
      category: "Getting Started"
    },
    {
      id: 2,
      title: "The Science of Making & Breaking Habits",
      description: "Andrew Huberman discusses the neuroscience behind habit formation and practical strategies.",
      embedUrl: "https://www.youtube.com/embed/Wcs2PFz5q6g",
      duration: "13:10",
      category: "Psychology"
    },
    {
      id: 3,
      title: "How to Build a Habit in 4 Simple Steps",
      description: "Simple and practical framework for building any habit successfully.",
      embedUrl: "https://www.youtube.com/embed/mNeXuCYiE0U",
      duration: "8:30",
      category: "Getting Started"
    },
    {
      id: 4,
      title: "The Power of Habit Stacking",
      description: "Learn how to link new habits to existing ones for effortless habit building.",
      embedUrl: "https://www.youtube.com/embed/zcOz7QGv3bU",
      duration: "10:15",
      category: "Advanced Tips"
    },
    {
      id: 5,
      title: "Why Motivation is Garbage",
      description: "Understanding why discipline beats motivation for building lasting habits.",
      embedUrl: "https://www.youtube.com/embed/TQMbvJNRpLE",
      duration: "11:30",
      category: "Psychology"
    },
    {
      id: 6,
      title: "How to Break Bad Habits",
      description: "Proven strategies to identify triggers and eliminate unwanted habits permanently.",
      embedUrl: "https://www.youtube.com/embed/75d_29QWELk",
      duration: "9:45",
      category: "Advanced Tips"
    }
  ]

  // Filter videos by category
  const getFilteredVideos = () => {
    if (activeVideoCategory === 'all') {
      return videoTutorials
    }
    return videoTutorials.filter(video => video.category === activeVideoCategory)
  }

  // Journal CRUD Functions
  const fetchJournalEntries = async () => {
    try {
      console.log('Fetching journal entries with filters:', journalFilters)
      const token = localStorage.getItem('accessToken')
      
      if (!token) {
        console.error('No access token found')
        return
      }
      
      const params = new URLSearchParams()
      
      // Only add mood filter if it's not 'all'
      if (journalFilters.mood && journalFilters.mood !== 'all') {
        params.append('mood', journalFilters.mood)
      }
      
      if (journalFilters.tag) params.append('search', journalFilters.tag)
      params.append('page', journalFilters.page.toString())
      
      console.log('API URL:', `http://localhost:5000/api/journal?${params}`)
      
      const response = await axios.get(`http://localhost:5000/api/journal?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      console.log('Journal entries fetched:', response.data)
      
      setJournalEntries(response.data.entries || [])
      setJournalPagination(response.data.pagination || { current: 1, pages: 1, total: 0 })
    } catch (error) {
      console.error('Error fetching journal entries:', error)
      console.error('Error response:', error.response?.data)
      setJournalEntries([])
    }
  }

  const fetchJournalAnalytics = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await axios.get('http://localhost:5000/api/journal/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setJournalAnalytics(response.data)
    } catch (error) {
      console.error('Error fetching journal analytics:', error)
    }
  }

  const handleAddJournal = async (e) => {
    e.preventDefault()
    try {
      console.log('Submitting journal entry:', newJournal)
      const token = localStorage.getItem('accessToken')
      
      if (!token) {
        console.error('No access token found')
        alert('Please login again')
        return
      }
      
      const response = await axios.post('http://localhost:5000/api/journal', newJournal, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      console.log('Journal entry saved successfully:', response.data)
      
      setNewJournal({
        title: '',
        content: '',
        mood: 'neutral',
        goalReflections: [],
        challenges: [''],
        achievements: [''],
        tomorrowGoals: ['']
      })
      setShowAddJournal(false)
      
      // Fetch updated entries
      await fetchJournalEntries()
      await fetchJournalAnalytics()
      
      alert('Journal entry saved successfully!')
    } catch (error) {
      console.error('Error adding journal entry:', error)
      console.error('Error response:', error.response?.data)
      alert(`Failed to save journal entry: ${error.response?.data?.message || error.message}`)
    }
  }

  const handleUpdateJournal = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('accessToken')
      await axios.put(`http://localhost:5000/api/journal/${editingJournal._id}`, newJournal, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setNewJournal({
        title: '',
        content: '',
        mood: 'neutral',
        tags: [],
        habitReflections: [],
        goalReflections: [],
        gratitude: [''],
        challenges: [''],
        achievements: [''],
        tomorrowGoals: [''],
        isPrivate: true
      })
      setShowEditJournal(false)
      setEditingJournal(null)
      await fetchJournalEntries()
      await fetchJournalAnalytics()
    } catch (error) {
      console.error('Error updating journal entry:', error)
    }
  }

  const handleDeleteJournal = async (journalId) => {
    if (window.confirm('Are you sure you want to delete this journal entry?')) {
      try {
        const token = localStorage.getItem('accessToken')
        await axios.delete(`http://localhost:5000/api/journal/${journalId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        await fetchJournalEntries()
        await fetchJournalAnalytics()
      } catch (error) {
        console.error('Error deleting journal entry:', error)
      }
    }
  }
  const fetchGoals = async (category = 'all', status = 'all') => {
    try {
      const token = localStorage.getItem('accessToken')
      const params = new URLSearchParams()
      if (category !== 'all') params.append('category', category)
      if (status !== 'all') params.append('status', status)
      
      const response = await axios.get(`http://localhost:5000/api/goals?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setGoals(response.data.goals || [])
    } catch (error) {
      console.error('Error fetching goals:', error)
    }
  }

  const fetchGoalAnalytics = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await axios.get('http://localhost:5000/api/goals/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setGoalAnalytics(response.data)
    } catch (error) {
      console.error('Error fetching goal analytics:', error)
    }
  }

  const handleAddGoal = async (e) => {
    e.preventDefault()
    try {
      console.log('🎯 Adding new goal:', newGoal)
      const token = localStorage.getItem('accessToken')
      
      if (!token) {
        alert('Please login again')
        navigate('/auth')
        return
      }
      
      const response = await axios.post(`${API_URL}/api/goals`, newGoal, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      console.log('✅ Goal added successfully:', response.data)
      alert('Goal added successfully! 🎯')
      
      setNewGoal({
        title: '',
        description: '',
        category: 'personal',
        priority: 'medium',
        targetValue: '',
        targetDate: '',
        relatedHabits: [],
        milestones: []
      })
      setShowAddGoal(false)
      await fetchGoals(activeGoalCategory, activeGoalStatus)
      await fetchGoalAnalytics()
    } catch (error) {
      console.error('❌ Error adding goal:', error)
      console.error('Error response:', error.response?.data)
      
      if (error.response?.data?.errors) {
        const errorMessages = error.response.data.errors.map(err => err.msg).join('\n')
        alert(`Validation Error:\n${errorMessages}`)
      } else if (error.response?.data?.message) {
        alert(`Error: ${error.response.data.message}`)
      } else {
        alert('Failed to add goal. Please try again.')
      }
    }
  }

  const handleUpdateGoalProgress = async (goalId, progressValue, notes = '') => {
    try {
      console.log('📈 Updating goal progress:', { goalId, progressValue, notes })
      const token = localStorage.getItem('accessToken')
      
      const response = await axios.put(`${API_URL}/api/goals/${goalId}/progress`, {
        value: progressValue,
        notes
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      console.log('✅ Progress updated:', response.data)
      alert('Progress updated successfully! 📈')
      
      await fetchGoals(activeGoalCategory, activeGoalStatus)
      await fetchGoalAnalytics()
      setShowProgressModal(false)
      setProgressGoal(null)
      setProgressUpdate({ value: '', notes: '' })
    } catch (error) {
      console.error('❌ Error updating goal progress:', error)
      console.error('Error response:', error.response?.data)
      alert('Failed to update progress. Please try again.')
    }
  }

  const handleDeleteGoal = async (goalId) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      try {
        console.log('🗑️ Deleting goal:', goalId)
        const token = localStorage.getItem('accessToken')
        
        await axios.delete(`${API_URL}/api/goals/${goalId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        console.log('✅ Goal deleted successfully')
        alert('Goal deleted successfully!')
        
        await fetchGoals(activeGoalCategory, activeGoalStatus)
        await fetchGoalAnalytics()
      } catch (error) {
        console.error('❌ Error deleting goal:', error)
        alert('Failed to delete goal. Please try again.')
      }
    }
  }

  // Profile Handler Functions
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('Image size should be less than 2MB')
      return
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file')
      return
    }

    setUploadingImage(true)

    try {
      // Convert to base64
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64String = reader.result
        
        // Update profile with base64 image
        const token = localStorage.getItem('accessToken')
        await axios.put('http://localhost:5000/api/profile', 
          { avatar: base64String },
          { headers: { Authorization: `Bearer ${token}` }}
        )
        
        setProfileData({...profileData, avatar: base64String})
        setImagePreview(base64String)
        setUploadingImage(false)
      }
      reader.onerror = () => {
        alert('Error reading file')
        setUploadingImage(false)
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error uploading avatar:', error)
      alert('Failed to upload image')
      setUploadingImage(false)
    }
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('accessToken')
      await axios.put('http://localhost:5000/api/profile', profileData, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setShowProfileEdit(false)
      alert('Profile updated successfully!')
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Failed to update profile')
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      alert('Password must be at least 6 characters')
      return
    }

    try {
      const token = localStorage.getItem('accessToken')
      await axios.put('http://localhost:5000/api/profile/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setShowPasswordChange(false)
      alert('Password changed successfully!')
    } catch (error) {
      console.error('Error changing password:', error)
      alert(error.response?.data?.message || 'Failed to change password')
    }
  }

  const handleDeleteAccount = async (e) => {
    e.preventDefault()
    
    if (deleteAccountData.confirmation !== 'DELETE') {
      alert('Please type DELETE to confirm')
      return
    }

    try {
      const token = localStorage.getItem('accessToken')
      await axios.delete('http://localhost:5000/api/profile', {
        headers: { Authorization: `Bearer ${token}` },
        data: { password: deleteAccountData.password }
      })
      
      localStorage.removeItem('accessToken')
      navigate('/login')
    } catch (error) {
      console.error('Error deleting account:', error)
      alert(error.response?.data?.message || 'Failed to delete account')
    }
  }

  // Fetch profile data on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('accessToken')
        const response = await axios.get('http://localhost:5000/api/profile', {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        if (response.data.profile) {
          setProfileData(response.data.profile)
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
      }
    }

    if (user) {
      fetchProfile()
      // Also initialize profileData from user object
      setProfileData({
        username: user.username || '',
        email: user.email || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
        avatar: user.avatar || '',
        phone: user.phone || '',
        location: user.location || '',
        website: user.website || '',
        birthDate: user.birthDate || ''
      })
    }
  }, [user])

  const getGoalProgressPercentage = (goal) => {
    if (!goal.targetValue || goal.targetValue === 0) return 0
    return Math.min(Math.round((goal.currentValue / goal.targetValue) * 100), 100)
  }

  const getGoalStatusColor = (goal) => {
    const percentage = getGoalProgressPercentage(goal)
    if (goal.status === 'completed') return '#10b981'
    if (goal.status === 'paused') return '#6b7280'
    if (goal.status === 'cancelled') return '#ef4444'
    if (percentage >= 80) return '#22c55e'
    if (percentage >= 60) return '#3b82f6'
    if (percentage >= 40) return '#f59e0b'
    return '#ef4444'
  }

  const getDaysRemaining = (targetDate) => {
    const today = new Date()
    const target = new Date(targetDate)
    const diffTime = target - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const isGoalOverdue = (goal) => {
    return new Date() > new Date(goal.targetDate) && goal.status !== 'completed'
  }
  const updateCalendarHabits = () => {
    const calendarData = {}
    const currentMonth = currentDate.getMonth()
    const currentYear = currentDate.getFullYear()
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
    
    console.log('📅 Updating Calendar:', {
      month: currentMonth + 1,
      year: currentYear,
      daysInMonth
    })

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day)
      const dateKey = date.toISOString().split('T')[0]
      const dayHabits = getHabitsForToday(date)
      const dayCompleted = getCompletedHabitsForToday(date)
      const today = new Date()
      
      calendarData[dateKey] = {
        date: date,
        habits: dayHabits,
        completed: dayCompleted,
        total: dayHabits.length,
        completionRate: dayHabits.length > 0 ? Math.round((dayCompleted.length / dayHabits.length) * 100) : 0,
        isToday: date.toDateString() === today.toDateString(),
        isPast: date < new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        isFuture: date > new Date(today.getFullYear(), today.getMonth(), today.getDate())
      }
      
      // Debug today's date
      if (calendarData[dateKey].isToday) {
        console.log('✅ Today found:', {
          day,
          dateKey,
          isToday: true,
          habits: dayHabits.length,
          completed: dayCompleted.length
        })
      }
    }
    
    console.log('📊 Calendar data keys:', Object.keys(calendarData).length)
    
    setCalendarHabits(calendarData)
  }

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()
    
    console.log('📅 Calendar Generation:', {
      year,
      month: month + 1,
      monthName: firstDay.toLocaleString('default', { month: 'long' }),
      daysInMonth,
      startingDayOfWeek,
      firstDayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][startingDayOfWeek]
    })
    
    const days = []
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
      console.log(`Empty cell ${i + 1}`)
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayDate = new Date(year, month, day)
      days.push(dayDate)
      
      // Log every day being added
      if (day === 21 || day === 1 || day === daysInMonth) {
        console.log(`✅ Day ${day} added:`, dayDate.toDateString())
      }
    }
    
    console.log('✅ Total calendar cells:', days.length)
    console.log('✅ Days in month:', days.filter(d => d !== null).length)
    console.log('✅ Empty cells:', days.filter(d => d === null).length)
    console.log('✅ All days:', days.map(d => d ? d.getDate() : 'empty'))
    
    return days
  }

  const navigateMonth = (direction) => {
    setCalendarAnimating(true)
    setTimeout(() => {
      const newDate = new Date(currentDate)
      newDate.setMonth(currentDate.getMonth() + direction)
      setCurrentDate(newDate)
      setCalendarAnimating(false)
    }, 150)
  }

  const selectDate = (date) => {
    if (!date) return
    setSelectedDate(date)
    const dateKey = date.toISOString().split('T')[0]
    const dayData = calendarHabits[dateKey]
    if (dayData) {
      setSelectedDateHabits(dayData.habits)
      setShowHabitDetails(true)
    }
  }

  const getDateClassName = (date) => {
    if (!date) return 'calendar-day empty'
    
    const dateKey = date.toISOString().split('T')[0]
    const dayData = calendarHabits[dateKey]
    const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString()
    const isToday = date.toDateString() === new Date().toDateString()
    
    let className = 'calendar-day'
    
    if (isToday) className += ' today'
    if (isSelected) className += ' selected'
    if (dayData?.isPast) className += ' past'
    if (dayData?.isFuture) className += ' future'
    
    // Add completion rate classes
    if (dayData?.completionRate >= 100) className += ' perfect'
    else if (dayData?.completionRate >= 80) className += ' excellent'
    else if (dayData?.completionRate >= 60) className += ' good'
    else if (dayData?.completionRate >= 40) className += ' fair'
    else if (dayData?.completionRate > 0) className += ' poor'
    else if (dayData?.total > 0) className += ' none'
    
    return className
  }

  // Get habits that should be shown today based on frequency
  const getHabitsForToday = (date) => {
    if (!habits || habits.length === 0) return []

    const today = new Date(date)
    today.setHours(0, 0, 0, 0)

    return habits.filter(habit => {
      const habitCreatedDate = new Date(habit.createdAt)
      habitCreatedDate.setHours(0, 0, 0, 0)

      // Don't show habits created in the future
      if (today < habitCreatedDate) return false

      if (habit.frequency === 'daily') {
        return true // Daily habits show every day
      }

      if (habit.frequency === 'weekly') {
        // Weekly habits show on the same day of week as created
        return today.getDay() === habitCreatedDate.getDay()
      }

      if (habit.frequency === 'monthly') {
        // Monthly habits show on the same date of month as created
        return today.getDate() === habitCreatedDate.getDate()
      }

      return false
    })
  }

  // Get completed habits for today
  const getCompletedHabitsForToday = (date) => {
    if (!habits || habits.length === 0) return []

    const today = new Date(date)
    today.setHours(0, 0, 0, 0)

    return habits.filter(habit => {
      if (!habit.completions || habit.completions.length === 0) return false

      return habit.completions.some(completion => {
        const completionDate = new Date(completion.date)
        completionDate.setHours(0, 0, 0, 0)
        return completionDate.getTime() === today.getTime()
      })
    })
  }

  // Check if habit is completed today
  const isHabitCompletedToday = (habit) => {
    if (!habit.completions || habit.completions.length === 0) return false

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return habit.completions.some(completion => {
      const completionDate = new Date(completion.date)
      completionDate.setHours(0, 0, 0, 0)
      return completionDate.getTime() === today.getTime()
    })
  }

  // Check if habit should be shown today based on frequency
  const shouldShowHabitToday = (habit) => {
    const today = new Date()
    const habitCreatedDate = new Date(habit.createdAt)

    if (habit.frequency === 'daily') {
      return true
    }

    if (habit.frequency === 'weekly') {
      return today.getDay() === habitCreatedDate.getDay()
    }

    if (habit.frequency === 'monthly') {
      return today.getDate() === habitCreatedDate.getDate()
    }

    return false
  }

  // Get habit priority color
  const getPriorityColor = (priority) => {
    const colors = {
      high: '#ef4444',
      medium: '#f59e0b',
      low: '#10b981'
    }
    return colors[priority] || colors.medium
  }

  // Check if reminder time has passed for today
  const isReminderTimePassed = (reminderTime) => {
    if (!reminderTime) return true // If no reminder time, always allow completion

    const now = new Date()
    const [hours, minutes] = reminderTime.split(':').map(Number)
    const reminderDateTime = new Date()
    reminderDateTime.setHours(hours, minutes, 0, 0)

    return now >= reminderDateTime
  }

  // Get next occurrence date for habit based on frequency
  const getNextOccurrenceDate = (habit) => {
    const today = new Date()
    const habitCreatedDate = new Date(habit.createdAt)

    if (habit.frequency === 'daily') {
      return today
    }

    if (habit.frequency === 'weekly') {
      const daysUntilNext = (habitCreatedDate.getDay() - today.getDay() + 7) % 7
      const nextDate = new Date(today)
      nextDate.setDate(today.getDate() + daysUntilNext)
      return nextDate
    }

    if (habit.frequency === 'monthly') {
      const nextDate = new Date(today.getFullYear(), today.getMonth(), habitCreatedDate.getDate())
      if (nextDate < today) {
        nextDate.setMonth(nextDate.getMonth() + 1)
      }
      return nextDate
    }

    return today
  }

  // Calculate real-time streak stats
  const calculateStreakStats = () => {
    if (!habits || habits.length === 0) {
      return { activeStreaks: 0, bestStreak: 0, totalStreaks: 0 }
    }

    const activeStreaks = habits.filter(habit => (habit.streak || 0) > 0).length
    const bestStreak = Math.max(...habits.map(habit => habit.streak || 0), 0)
    const totalStreaks = habits.reduce((sum, habit) => sum + (habit.streak || 0), 0)

    return { activeStreaks, bestStreak, totalStreaks }
  }

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    navigate('/login')
  }

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    localStorage.setItem('darkMode', newDarkMode.toString())
  }

  const handleCompleteHabit = async (habitId) => {
    console.log('Completing habit:', habitId) // Debug log
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        alert('Please login again')
        navigate('/auth')
        return
      }

      console.log('Sending request to:', `${API_URL}/api/habits/${habitId}/complete`) // Debug log
      
      const response = await axios.post(`${API_URL}/api/habits/${habitId}/complete`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      console.log('Response:', response.data) // Debug log
      
      if (response.data.streakInfo) {
        const { streakInfo, pointsEarned, bonusMessages } = response.data
        let message = `✅ Habit completed! +${pointsEarned} points\n`
        
        if (streakInfo.isNew) {
          message += `🌟 Started a new streak!`
        } else if (streakInfo.isContinued) {
          message += `🔥 ${streakInfo.current} day streak!`
        }
        
        if (bonusMessages && bonusMessages.length > 0) {
          message += `\n\n🎁 Bonuses:\n${bonusMessages.join('\n')}`
        }
        
        alert(message)
      }
      
      // Refresh data
      await fetchHabits(activeCategory)
      await fetchAnalytics()
    } catch (error) {
      console.error('Error completing habit:', error)
      console.error('Error response:', error.response) // Debug log
      if (error.response?.data?.message) {
        alert(error.response.data.message)
      } else {
        alert('Failed to complete habit. Please try again.')
      }
    }
  }

  const handleAddHabit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('accessToken')
      await axios.post('http://localhost:5000/api/habits', newHabit, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setNewHabit({ 
        name: '', 
        description: '', 
        frequency: 'daily',
        category: 'personal',
        reminderTime: '',
        priority: 'medium'
      })
      setShowAddHabit(false)
      await fetchHabits(activeCategory)
      await fetchAnalytics()
    } catch (error) {
      console.error('Error adding habit:', error)
    }
  }

  const getCategoryIcon = (category) => {
    const icons = {
      health: 'fa-heart',
      productivity: 'fa-briefcase',
      personal: 'fa-user',
      fitness: 'fa-dumbbell',
      study: 'fa-book',
      all: 'fa-th-large'
    }
    return icons[category] || 'fa-circle'
  }

  const handleCategoryFilter = async (category) => {
    setActiveCategory(category)
    await fetchHabits(category)
  }

  const handleEditHabit = (habit) => {
    setEditingHabit(habit)
    setNewHabit({
      name: habit.name,
      description: habit.description || '',
      frequency: habit.frequency,
      category: habit.category,
      reminderTime: habit.reminderTime || '',
      goal: habit.goal || '',
      priority: habit.priority
    })
    setShowEditHabit(true)
  }

  const handleUpdateHabit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('accessToken')
      await axios.put(`http://localhost:5000/api/habits/${editingHabit._id}`, newHabit, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setNewHabit({ 
        name: '', 
        description: '', 
        frequency: 'daily',
        category: 'personal',
        reminderTime: '',
        goal: '',
        priority: 'medium'
      })
      setShowEditHabit(false)
      setEditingHabit(null)
      await fetchHabits(activeCategory)
      await fetchAnalytics()
    } catch (error) {
      console.error('Error updating habit:', error)
    }
  }

  const handleDeleteHabit = async (habitId) => {
    if (window.confirm('Are you sure you want to delete this habit?')) {
      try {
        const token = localStorage.getItem('accessToken')
        await axios.delete(`http://localhost:5000/api/habits/${habitId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        await fetchHabits(activeCategory)
        await fetchAnalytics()
      } catch (error) {
        console.error('Error deleting habit:', error)
      }
    }
  }
  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem('accessToken')
      
      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await axios.get('http://localhost:5000/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        setUser(response.data.user)
        
        await fetchHabits()
        await fetchAnalytics()
        await fetchGoals()
        await fetchGoalAnalytics()
        await fetchJournalEntries()
        await fetchJournalAnalytics()
        
        setMotivationalQuote(quotes[Math.floor(Math.random() * quotes.length)])
        
        const savedDarkMode = localStorage.getItem('darkMode') === 'true'
        setDarkMode(savedDarkMode)
        
      } catch (error) {
        console.error('Error fetching user data:', error)
        localStorage.removeItem('accessToken')
        navigate('/login')
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [navigate])

  // Real-time data refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (user) {
        fetchHabits(activeCategory)
        fetchAnalytics()
        calculateRealTimeAnalytics()
      }
    }, 30000) // Refresh every 30 seconds

    return () => clearInterval(interval)
  }, [user, activeCategory])

  // Update analytics when habits change
  useEffect(() => {
    if (habits && habits.length > 0) {
      calculateRealTimeAnalytics()
      // Calculate automatic rewards and penalties when habits change
      const automaticRewards = calculateAutomaticRewards()
      const streakPenalties = calculateStreakPenalties()
      
      // Combine rewards and penalties
      const allRewardsAndPenalties = [...automaticRewards, ...streakPenalties]
      
      // Debug: Log rewards calculation
      console.log('🏆 Automatic Rewards:', automaticRewards)
      console.log('⚠️ Streak Penalties:', streakPenalties)
      console.log('📊 Total Rewards & Penalties:', allRewardsAndPenalties)
      
      setRewards(allRewardsAndPenalties)
    }
  }, [habits])

  // Update calendar when currentDate or habits change
  useEffect(() => {
    if (habits && habits.length > 0) {
      updateCalendarHabits()
    }
  }, [currentDate, habits])

  // Force update calendar when calendar section is opened
  useEffect(() => {
    if (activeSection === 'calendar' && habits && habits.length > 0) {
      console.log('🔄 Calendar section opened - forcing update')
      updateCalendarHabits()
    }
  }, [activeSection])

  // Update data when activeCategory changes
  useEffect(() => {
    if (user) {
      fetchHabits(activeCategory)
    }
  }, [activeCategory, user])

  // Update journal entries when filters change
  useEffect(() => {
    if (user && activeSection === 'journal') {
      fetchJournalEntries()
    }
  }, [journalFilters, user, activeSection])

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-logo-container">
          <div className="loading-circle"></div>
          <img src="/src/assets/logo.png" alt="Logo" className="loading-logo" />
        </div>
        <p>Loading your dashboard...</p>
      </div>
    )
  }

  return (
    <div className={`dashboard ${darkMode ? 'dark-mode' : ''}`}>
      {/* Video Background */}
      <video 
        className="dashboard-video-bg"
        autoPlay 
        muted 
        loop 
        playsInline
      >
        <source src={backgroundVideo} type="video/mp4" />
      </video>

      <Sidebar 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />

      <main className={`main-content ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <header className="dashboard-header">
          <div className="header-content">
            <div className="header-left">
              <button 
                className="sidebar-toggle mobile-only"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <i className="fas fa-bars"></i>
              </button>
              <div className="welcome-section">
                <h1>Welcome back, <span className="username">{user?.username}</span>!</h1>
                <p className="date">{new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
              </div>
            </div>
            
            <div className="header-right">
              <button className="header-btn" onClick={toggleDarkMode}>
                <i className={`fas ${darkMode ? 'fa-sun' : 'fa-moon'}`}></i>
              </button>
              <button className="header-btn logout-btn" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt"></i>
                <span className="logout-text">Logout</span>
              </button>
            </div>
          </div>
        </header>
        <div className="dashboard-main">
          {activeSection === 'dashboard' && (
            <div className="dashboard-content">
              <div className="quote-card">
                <i className="fas fa-quote-left quote-icon"></i>
                <p className="quote-text">{motivationalQuote}</p>
              </div>

              {analytics && (
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon">
                      <i className="fas fa-check-circle"></i>
                    </div>
                    <div className="stat-content">
                      <h3>{habits.length}</h3>
                      <p>Total Habits</p>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon">
                      <i className="fas fa-calendar-check"></i>
                    </div>
                    <div className="stat-content">
                      <h3>{analytics.totalCompletions || 0}</h3>
                      <p>Total Completions</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon">
                      <i className="fas fa-fire"></i>
                    </div>
                    <div className="stat-content">
                      <h3>{calculateStreakStats().activeStreaks}</h3>
                      <p>Active Streaks</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon">
                      <i className="fas fa-trophy"></i>
                    </div>
                    <div className="stat-content">
                      <h3>{calculateStreakStats().bestStreak}</h3>
                      <p>Best Streak</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="section">
                <div className="section-header">
                  <h2>Today's Habits</h2>
                  <button 
                    className="add-habit-btn"
                    onClick={() => setShowAddHabit(true)}
                  >
                    <i className="fas fa-plus"></i>
                    Add Habit
                  </button>
                </div>
                
                {habits.length === 0 ? (
                  <div className="no-habits">
                    <i className="fas fa-seedling no-habits-icon"></i>
                    <h4>No habits yet</h4>
                    <p>Start building better habits today!</p>
                    <button 
                      className="btn primary"
                      onClick={() => setShowAddHabit(true)}
                    >
                      Create Your First Habit
                    </button>
                  </div>
                ) : (
                  <div className="habits-grid">
                    {habits.filter(habit => shouldShowHabitToday(habit)).slice(0, 6).map(habit => {
                      const isCompletedToday = isHabitCompletedToday(habit)
                      const nextOccurrence = getNextOccurrenceDate(habit)
                      const isToday = nextOccurrence.toDateString() === new Date().toDateString()
                      const canComplete = isToday // Removed reminder time restriction
                      
                      return (
                        <div 
                          key={habit._id} 
                          className={`habit-card ${isCompletedToday ? 'completed' : ''} ${
                            habit.streakStatus && habit.streakStatus.isBroken ? 'streak-broken' : ''
                          } priority-${habit.priority}`}
                          style={{ borderLeftColor: getPriorityColor(habit.priority) }}
                        >
                          <div className="habit-header">
                            <div className="habit-title-section">
                              <h4>{habit.name}</h4>
                              <div className="habit-meta">
                                <span className={`habit-category ${habit.category}`}>
                                  <i className={`fas ${getCategoryIcon(habit.category)}`}></i>
                                  {habit.category}
                                </span>
                                <span className={`habit-frequency ${habit.frequency}`}>
                                  <i className="fas fa-calendar"></i>
                                  {habit.frequency}
                                </span>
                              </div>
                            </div>
                            <div className="habit-actions">
                              <button
                                className={`complete-btn ${isCompletedToday ? 'completed' : ''} ${
                                  !canComplete ? 'disabled' : ''
                                }`}
                                onClick={() => handleCompleteHabit(habit._id)}
                                disabled={isCompletedToday || !canComplete}
                                title={
                                  isCompletedToday ? "Already completed today" : 
                                  !isToday ? `Next occurrence: ${nextOccurrence.toLocaleDateString()}` :
                                  "Mark as completed"
                                }
                              >
                                <i className="fas fa-check"></i>
                              </button>
                            </div>
                          </div>
                          
                          {habit.description && (
                            <p className="habit-description">{habit.description}</p>
                          )}

                          {habit.reminderTime && (
                            <div className="habit-reminder">
                              <i className="fas fa-clock"></i>
                              <span>Reminder: {habit.reminderTime}</span>
                              {!isReminderTimePassed(habit.reminderTime) && (
                                <span className="reminder-pending">
                                  <i className="fas fa-hourglass-half"></i>
                                  Waiting for reminder time
                                </span>
                              )}
                            </div>
                          )}

                          {/* Frequency-based next occurrence */}
                          {!isToday && (
                            <div className="next-occurrence">
                              <i className="fas fa-calendar-plus"></i>
                              <span>Next: {nextOccurrence.toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                month: 'short', 
                                day: 'numeric' 
                              })}</span>
                            </div>
                          )}
                          
                          {habit.streakStatus && habit.streakStatus.message && (
                            <div className={`streak-message ${
                              habit.streakStatus.isBroken ? 'broken' : 
                              habit.streakStatus.isInGracePeriod ? 'warning' : 
                              'active'
                            }`}>
                              <i className={`fas ${
                                habit.streakStatus.isBroken ? 'fa-exclamation-circle' : 
                                habit.streakStatus.isInGracePeriod ? 'fa-exclamation-triangle' : 
                                'fa-fire'
                              }`}></i>
                              <span>{habit.streakStatus.message}</span>
                              {habit.streakStatus.isInGracePeriod && habit.streakStatus.hoursRemaining && (
                                <span className="grace-period-timer">
                                  ⏰ {Math.ceil(habit.streakStatus.hoursRemaining)}h left
                                </span>
                              )}
                            </div>
                          )}
                          
                          <div className="habit-stats">
                            <div className="stat-item">
                              <span className={`streak-stat ${(habit.streak || 0) > 0 ? 'active' : 'inactive'}`}>
                                <i className="fas fa-fire"></i>
                                <strong>{habit.streak || 0}</strong> day streak
                              </span>
                            </div>
                            
                            <div className="stat-item">
                              <span className="frequency-stat">
                                <i className="fas fa-repeat"></i>
                                <strong>{habit.frequency}</strong> habit
                              </span>
                            </div>
                            
                            <div className="stat-item">
                              <span className={`priority-stat priority-${habit.priority || 'medium'}`}>
                                <i className="fas fa-flag"></i>
                                <strong>{habit.priority || 'medium'}</strong> priority
                              </span>
                            </div>
                            
                            <div className="stat-item">
                              <span className="completion-stat">
                                <i className="fas fa-check-circle"></i>
                                <strong>{(habit.completions && habit.completions.length) || 0}</strong> completions
                              </span>
                            </div>
                          </div>

                          <div className="habit-progress">
                            <div className="progress-info">
                              <span className={`today-status ${isCompletedToday ? 'completed' : canComplete ? 'pending' : 'waiting'}`}>
                                {isCompletedToday ? (
                                  <><i className="fas fa-check-circle"></i> Completed Today</>
                                ) : canComplete ? (
                                  <><i className="fas fa-clock"></i> Pending Today</>
                                ) : !isToday ? (
                                  <><i className="fas fa-calendar"></i> Scheduled for {nextOccurrence.toLocaleDateString()}</>
                                ) : (
                                  <><i className="fas fa-hourglass-half"></i> Waiting for {habit.reminderTime}</>
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'habits' && (
            <div className="dashboard-content">
              <div className="section-header">
                <h2>My Habits</h2>
                <button 
                  className="add-habit-btn"
                  onClick={() => setShowAddHabit(true)}
                >
                  <i className="fas fa-plus"></i>
                  Add Habit
                </button>
              </div>

              {/* Category Filter Tabs */}
              <div className="category-tabs">
                {['all', 'health', 'productivity', 'study', 'personal', 'fitness'].map(category => (
                  <button 
                    key={category}
                    className={`category-tab ${activeCategory === category ? 'active' : ''}`}
                    onClick={() => handleCategoryFilter(category)}
                  >
                    <i className={`fas ${getCategoryIcon(category)}`}></i>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </button>
                ))}
              </div>

              {/* Habits Grid */}
              {habits.length === 0 ? (
                <div className="no-habits">
                  <i className="fas fa-seedling no-habits-icon"></i>
                  <h4>No habits yet</h4>
                  <p>Start building better habits today!</p>
                  <button 
                    className="btn primary"
                    onClick={() => setShowAddHabit(true)}
                  >
                    Create Your First Habit
                  </button>
                </div>
              ) : (
                <div className="habits-grid">
                  {habits.map(habit => {
                    const isCompletedToday = isHabitCompletedToday(habit)
                    const nextOccurrence = getNextOccurrenceDate(habit)
                    const isToday = nextOccurrence.toDateString() === new Date().toDateString()
                    const canComplete = isToday // Removed reminder time restriction
                    
                    return (
                      <div 
                        key={habit._id} 
                        className={`habit-card ${isCompletedToday ? 'completed' : ''} ${
                          habit.streakStatus && habit.streakStatus.isBroken ? 'streak-broken' : ''
                        } priority-${habit.priority}`}
                        style={{ borderLeftColor: getPriorityColor(habit.priority) }}
                      >
                        <div className="habit-header">
                          <div className="habit-title-section">
                            <h4>{habit.name}</h4>
                            <div className="habit-meta">
                              <span className={`habit-category ${habit.category}`}>
                                <i className={`fas ${getCategoryIcon(habit.category)}`}></i>
                                {habit.category}
                              </span>
                              <span className={`habit-frequency ${habit.frequency}`}>
                                <i className="fas fa-calendar"></i>
                                {habit.frequency}
                              </span>
                            </div>
                          </div>
                          <div className="habit-actions">
                            <button
                              className={`complete-btn ${isCompletedToday ? 'completed' : ''} ${
                                !canComplete ? 'disabled' : ''
                              }`}
                              onClick={() => handleCompleteHabit(habit._id)}
                              disabled={isCompletedToday || !canComplete}
                              title={
                                isCompletedToday ? "Already completed today" : 
                                !isToday ? `Next occurrence: ${nextOccurrence.toLocaleDateString()}` :
                                "Mark as completed"
                              }
                            >
                              <i className="fas fa-check"></i>
                            </button>
                            <button
                              className="edit-btn"
                              onClick={() => handleEditHabit(habit)}
                              title="Edit habit"
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button
                              className="delete-btn"
                              onClick={() => handleDeleteHabit(habit._id)}
                              title="Delete habit"
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </div>
                        
                        {habit.description && (
                          <p className="habit-description">{habit.description}</p>
                        )}

                        {habit.reminderTime && (
                          <div className="habit-reminder">
                            <i className="fas fa-clock"></i>
                            <span>Reminder: {habit.reminderTime}</span>
                            {!isReminderTimePassed(habit.reminderTime) && (
                              <span className="reminder-pending">
                                <i className="fas fa-hourglass-half"></i>
                                Waiting for reminder time
                              </span>
                            )}
                          </div>
                        )}

                        {/* Frequency-based next occurrence */}
                        {!isToday && (
                          <div className="next-occurrence">
                            <i className="fas fa-calendar-plus"></i>
                            <span>Next: {nextOccurrence.toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              month: 'short', 
                              day: 'numeric' 
                            })}</span>
                          </div>
                        )}
                        
                        {habit.streakStatus && habit.streakStatus.message && (
                          <div className={`streak-message ${
                            habit.streakStatus.isBroken ? 'broken' : 
                            habit.streakStatus.isInGracePeriod ? 'warning' : 
                            'active'
                          }`}>
                            <i className={`fas ${
                              habit.streakStatus.isBroken ? 'fa-exclamation-circle' : 
                              habit.streakStatus.isInGracePeriod ? 'fa-exclamation-triangle' : 
                              'fa-fire'
                            }`}></i>
                            <span>{habit.streakStatus.message}</span>
                            {habit.streakStatus.isInGracePeriod && habit.streakStatus.hoursRemaining && (
                              <span className="grace-period-timer">
                                ⏰ {Math.ceil(habit.streakStatus.hoursRemaining)}h left
                              </span>
                            )}
                          </div>
                        )}
                        
                        <div className="habit-stats">
                          <div className="stat-item">
                            <span className={`streak-stat ${(habit.streak || 0) > 0 ? 'active' : 'inactive'}`}>
                              <i className="fas fa-fire"></i>
                              <strong>{habit.streak || 0}</strong> day streak
                            </span>
                          </div>
                          
                          <div className="stat-item">
                            <span className="frequency-stat">
                              <i className="fas fa-repeat"></i>
                              <strong>{habit.frequency}</strong> habit
                            </span>
                          </div>
                          
                          <div className="stat-item">
                            <span className={`priority-stat priority-${habit.priority || 'medium'}`}>
                              <i className="fas fa-flag"></i>
                              <strong>{habit.priority || 'medium'}</strong> priority
                            </span>
                          </div>
                          
                          <div className="stat-item">
                            <span className="completion-stat">
                              <i className="fas fa-check-circle"></i>
                              <strong>{(habit.completions && habit.completions.length) || 0}</strong> completions
                            </span>
                          </div>
                        </div>

                        <div className="habit-progress">
                          <div className="progress-info">
                            <span className={`today-status ${isCompletedToday ? 'completed' : canComplete ? 'pending' : 'waiting'}`}>
                              {isCompletedToday ? (
                                <><i className="fas fa-check-circle"></i> Completed Today</>
                              ) : canComplete ? (
                                <><i className="fas fa-clock"></i> Pending Today</>
                              ) : !isToday ? (
                                <><i className="fas fa-calendar"></i> Scheduled for {nextOccurrence.toLocaleDateString()}</>
                              ) : (
                                <><i className="fas fa-hourglass-half"></i> Waiting for {habit.reminderTime}</>
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Habit Statistics Summary */}
                        <div className="habit-summary">
                          <div className="summary-item">
                            <span className="summary-label">Created:</span>
                            <span className="summary-value">{new Date(habit.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="summary-item">
                            <span className="summary-label">Last Completed:</span>
                            <span className="summary-value">
                              {habit.completions && habit.completions.length > 0 
                                ? new Date(habit.completions[habit.completions.length - 1].date).toLocaleDateString()
                                : 'Never'
                              }
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Habit Statistics Overview */}
              {habits.length > 0 && (
                <div className="habits-overview">
                  <h3>Habits Overview</h3>
                  <div className="overview-stats">
                    <div className="overview-stat">
                      <div className="stat-icon daily">
                        <i className="fas fa-sun"></i>
                      </div>
                      <div className="stat-content">
                        <h4>{habits.filter(h => h.frequency === 'daily').length}</h4>
                        <p>Daily Habits</p>
                      </div>
                    </div>
                    
                    <div className="overview-stat">
                      <div className="stat-icon weekly">
                        <i className="fas fa-calendar-week"></i>
                      </div>
                      <div className="stat-content">
                        <h4>{habits.filter(h => h.frequency === 'weekly').length}</h4>
                        <p>Weekly Habits</p>
                      </div>
                    </div>
                    
                    <div className="overview-stat">
                      <div className="stat-icon monthly">
                        <i className="fas fa-calendar-alt"></i>
                      </div>
                      <div className="stat-content">
                        <h4>{habits.filter(h => h.frequency === 'monthly').length}</h4>
                        <p>Monthly Habits</p>
                      </div>
                    </div>
                    
                    <div className="overview-stat">
                      <div className="stat-icon priority">
                        <i className="fas fa-exclamation"></i>
                      </div>
                      <div className="stat-content">
                        <h4>{habits.filter(h => h.priority === 'high').length}</h4>
                        <p>High Priority</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSection === 'rewards' && (
            <div className="dashboard-content">
              <div className="section-header">
                <h2>Performance-Based Rewards</h2>
                <div className="rewards-info">
                  <div className="info-card">
                    <div className="info-icon">
                      <i className="fas fa-trophy"></i>
                    </div>
                    <div className="info-content">
                      <h4>Automatic Achievements</h4>
                      <p>Rewards are earned automatically based on your habit completion performance</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Summary */}
              <div className="performance-summary">
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-calendar-check"></i>
                  </div>
                  <div className="summary-content">
                    <h3>{realTimeStats.todayProgress}%</h3>
                    <p>Today's Progress</p>
                    <span className={`trend ${realTimeStats.todayProgress >= 70 ? 'positive' : realTimeStats.todayProgress >= 40 ? 'neutral' : 'negative'}`}>
                      {realTimeStats.todayProgress >= 70 ? 'Excellent!' : realTimeStats.todayProgress >= 40 ? 'Good progress' : 'Keep going!'}
                    </span>
                  </div>
                </div>
                
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-fire"></i>
                  </div>
                  <div className="summary-content">
                    <h3>{realTimeStats.currentStreak}</h3>
                    <p>Active Streaks</p>
                    <span className="trend positive">
                      Best: {realTimeStats.longestStreak} days
                    </span>
                  </div>
                </div>
                
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-exclamation-triangle"></i>
                  </div>
                  <div className="summary-content">
                    <h3>{habits.filter(h => h.streakStatus && h.streakStatus.isBroken).length}</h3>
                    <p>Broken Streaks</p>
                    <span className="trend negative">
                      Points deducted for maintenance failure
                    </span>
                  </div>
                </div>
                
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-star"></i>
                  </div>
                  <div className="summary-content">
                    <h3>{rewards.length}</h3>
                    <p>Rewards Earned</p>
                    <span className="trend positive">
                      Based on performance
                    </span>
                  </div>
                </div>
              </div>

              {/* Automatic Rewards Grid */}
              {rewards.length === 0 ? (
                <div className="no-rewards">
                  <i className="fas fa-medal no-rewards-icon"></i>
                  <h4>No rewards or penalties yet</h4>
                  <p>Complete your habits consistently to earn rewards, but be careful - broken streaks will result in point penalties!</p>
                  <div className="reward-tips">
                    <div className="tip positive">
                      <i className="fas fa-plus-circle"></i>
                      <span>Maintain streaks to earn bonus points</span>
                    </div>
                    <div className="tip negative">
                      <i className="fas fa-minus-circle"></i>
                      <span>Broken streaks result in point deductions</span>
                    </div>
                    <div className="tip warning">
                      <i className="fas fa-exclamation-triangle"></i>
                      <span>Longer streaks have higher penalties when broken</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rewards-grid">
                  {rewards.map(item => (
                    <div 
                      key={item.id} 
                      className={`reward-card automatic ${item.category === 'penalty' ? 'penalty' : item.rarity}`}
                      style={{ borderColor: item.color }}
                    >
                      <div className="reward-header">
                        <div className="reward-title-section">
                          <div className="reward-icon" style={{ color: item.color }}>
                            {item.icon}
                          </div>
                          <div className="reward-title-info">
                            <h4>{item.title}</h4>
                            <div className="reward-meta">
                              <span className={`reward-category ${item.category}`}>
                                <i className={`fas ${getRewardCategoryIcon(item.category)}`}></i>
                                {item.category}
                              </span>
                              {item.category !== 'penalty' && (
                                <span className={`reward-rarity ${item.rarity}`}>
                                  <i className="fas fa-gem"></i>
                                  {item.rarity}
                                </span>
                              )}
                              {item.category === 'penalty' && (
                                <span className={`penalty-severity ${item.severity}`}>
                                  <i className="fas fa-exclamation-triangle"></i>
                                  {item.severity}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="reward-badge">
                          <i className={`fas ${item.category === 'penalty' ? 'fa-minus-circle' : 'fa-check-circle'}`}></i>
                          <span>{item.category === 'penalty' ? 'Penalty' : 'Earned'}</span>
                        </div>
                      </div>
                      
                      <p className="reward-description">{item.description}</p>

                      {/* Points Section */}
                      <div className="reward-points">
                        <div className={`points-earned ${item.category === 'penalty' ? 'penalty' : ''}`}>
                          <i className="fas fa-coins"></i>
                          <span className="points-value">
                            {item.category === 'penalty' ? `-${item.pointsDeducted}` : `+${item.pointsEarned}`}
                          </span>
                          <span className="points-label">
                            {item.category === 'penalty' ? 'points deducted' : 'points earned'}
                          </span>
                        </div>
                      </div>

                      {/* Additional Penalty Info */}
                      {item.category === 'penalty' && (
                        <div className="penalty-details">
                          <div className="penalty-info">
                            <div className="penalty-stat">
                              <i className="fas fa-fire"></i>
                              <span>Lost {item.streakLength}-day streak</span>
                            </div>
                            <div className="penalty-stat">
                              <i className="fas fa-calendar-times"></i>
                              <span>{item.daysSinceBreak} days without maintenance</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Date */}
                      <div className="reward-earned-date">
                        <i className="fas fa-calendar"></i>
                        <span>
                          {item.category === 'penalty' ? 'Penalty applied on' : 'Earned on'} {' '}
                          {new Date(item.category === 'penalty' ? item.penaltyDate : item.earnedDate).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </span>
                      </div>

                      {/* Rarity Glow Effect (only for rewards) */}
                      {item.category !== 'penalty' && (
                        <div className={`rarity-glow ${item.rarity}`}></div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Performance Tips */}
              <div className="performance-tips-section">
                <h3>How to Earn Rewards & Avoid Penalties</h3>
                <div className="tips-grid">
                  <div className="tip-card positive">
                    <div className="tip-icon">
                      <i className="fas fa-trophy"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Perfect Month Champion</h4>
                      <p>Achieve 95%+ completion rate in a month</p>
                      <div className="tip-reward">
                        <i className="fas fa-coins"></i>
                        <span>+500 points</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="tip-card positive">
                    <div className="tip-icon">
                      <i className="fas fa-fire"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Streak Master</h4>
                      <p>Maintain a 30+ day streak on any habit</p>
                      <div className="tip-reward">
                        <i className="fas fa-coins"></i>
                        <span>+400 points</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="tip-card negative">
                    <div className="tip-icon">
                      <i className="fas fa-exclamation-triangle"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Streak Break Penalty</h4>
                      <p>Breaking a 30+ day streak without maintenance</p>
                      <div className="tip-penalty">
                        <i className="fas fa-coins"></i>
                        <span>-100 points</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="tip-card positive">
                    <div className="tip-icon">
                      <i className="fas fa-diamond"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Perfect Consistency</h4>
                      <p>Have active streaks on ALL your habits</p>
                      <div className="tip-reward">
                        <i className="fas fa-coins"></i>
                        <span>+350 points</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="tip-card negative">
                    <div className="tip-icon">
                      <i className="fas fa-calendar-times"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Maintenance Failure</h4>
                      <p>Not maintaining habits for 3+ days after streak break</p>
                      <div className="tip-penalty">
                        <i className="fas fa-coins"></i>
                        <span>-20 points</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="tip-card positive">
                    <div className="tip-icon">
                      <i className="fas fa-medal"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Century Club</h4>
                      <p>Complete 100+ habits in a single month</p>
                      <div className="tip-reward">
                        <i className="fas fa-coins"></i>
                        <span>+300 points</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'journal' && (
            <div className="dashboard-content">
              <div className="section-header">
                <h2>My Journal</h2>
                <div className="journal-controls">
                  <div className="journal-stats">
                    <div className="stat-card mini">
                      <div className="stat-icon journal">
                        <i className="fas fa-book"></i>
                      </div>
                      <div className="stat-content">
                        <h4>{journalEntries.length}</h4>
                        <p>Total Entries</p>
                      </div>
                    </div>
                    <div className="stat-card mini">
                      <div className="stat-icon journal">
                        <i className="fas fa-calendar-week"></i>
                      </div>
                      <div className="stat-content">
                        <h4>{journalEntries.filter(entry => {
                          const entryDate = new Date(entry.createdAt)
                          const weekAgo = new Date()
                          weekAgo.setDate(weekAgo.getDate() - 7)
                          return entryDate >= weekAgo
                        }).length}</h4>
                        <p>This Week</p>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    className="add-journal-btn"
                    onClick={() => setShowAddJournal(true)}
                  >
                    <i className="fas fa-plus"></i>
                    New Entry
                  </button>
                </div>
              </div>

              {/* Journal Analytics Overview */}
              {journalAnalytics && (
                <div className="journal-overview">
                  {/* Streak Status Message */}
                  {journalAnalytics.streakStatus && journalAnalytics.streakStatus.message && (
                    <div className={`streak-status-banner ${
                      journalAnalytics.streakStatus.isBroken ? 'broken' :
                      journalAnalytics.streakStatus.isInGracePeriod ? 'warning' :
                      'active'
                    }`}>
                      <i className={`fas ${
                        journalAnalytics.streakStatus.isBroken ? 'fa-exclamation-circle' :
                        journalAnalytics.streakStatus.isInGracePeriod ? 'fa-exclamation-triangle' :
                        'fa-fire'
                      }`}></i>
                      <span>{journalAnalytics.streakStatus.message}</span>
                      {journalAnalytics.streakStatus.isInGracePeriod && journalAnalytics.streakStatus.hoursRemaining > 0 && (
                        <span className="grace-timer">
                          ⏰ {Math.ceil(journalAnalytics.streakStatus.hoursRemaining)}h remaining
                        </span>
                      )}
                    </div>
                  )}
                  
                  <div className="overview-stats">
                    <div className="overview-stat">
                      <div className="stat-icon streak">
                        <i className="fas fa-fire"></i>
                      </div>
                      <div className="stat-content">
                        <h3>{journalAnalytics.writingStreak || 0}</h3>
                        <p>Writing Streak</p>
                        <span className="trend positive">Days</span>
                      </div>
                    </div>
                    
                    <div className="overview-stat">
                      <div className="stat-icon entries">
                        <i className="fas fa-book-open"></i>
                      </div>
                      <div className="stat-content">
                        <h3>{journalEntries.length || 0}</h3>
                        <p>Total Entries</p>
                        <span className="trend positive">All time</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Journal Filters */}
              <div className="journal-filters">
                <div className="filter-group">
                  <label>Mood:</label>
                  <select 
                    value={journalFilters.mood}
                    onChange={(e) => setJournalFilters({...journalFilters, mood: e.target.value, page: 1})}
                  >
                    <option value="all">🌟 All Moods</option>
                    <option value="excellent">😄 Excellent</option>
                    <option value="good">😊 Good</option>
                    <option value="neutral">😐 Neutral</option>
                    <option value="bad">😔 Bad</option>
                    <option value="terrible">😢 Terrible</option>
                  </select>
                </div>
                
                <div className="filter-group">
                  <label>Search:</label>
                  <input
                    type="text"
                    placeholder="Search entries..."
                    value={journalFilters.tag}
                    onChange={(e) => setJournalFilters({...journalFilters, tag: e.target.value, page: 1})}
                  />
                </div>
                
                <div className="filter-group">
                  <label>Sort by:</label>
                  <select 
                    value={journalFilters.sortBy || 'newest'}
                    onChange={(e) => setJournalFilters({...journalFilters, sortBy: e.target.value, page: 1})}
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="mood">By Mood</option>
                    <option value="wordCount">By Length</option>
                  </select>
                </div>
              </div>

              {/* Journal Entries */}
              {journalEntries.length === 0 ? (
                <div className="no-journal">
                  <i className="fas fa-book-open no-journal-icon"></i>
                  <h4>Start Your Journal Journey</h4>
                  <p>Document your thoughts, track your mood, and reflect on your habit-building journey.</p>
                  <button 
                    className="btn primary"
                    onClick={() => setShowAddJournal(true)}
                  >
                    Write Your First Entry
                  </button>
                </div>
              ) : (
                <div className="journal-entries">
                  {getFilteredJournalEntries().map(entry => (
                    <div key={entry._id} className="journal-entry-card">
                      <div className="journal-header">
                        <div className="journal-title-section">
                          <h4>{entry.title}</h4>
                          <div className="journal-meta">
                            <span className={`mood-indicator ${entry.mood}`}>
                              <i className={`fas ${getMoodIcon(entry.mood)}`}></i>
                              {entry.mood}
                            </span>
                            <span className="entry-date">
                              <i className="fas fa-calendar"></i>
                              {new Date(entry.createdAt).toLocaleDateString('en-US', {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </span>
                            <span className="word-count">
                              <i className="fas fa-file-word"></i>
                              {getWordCount(entry.content)} words
                            </span>
                          </div>
                        </div>
                        
                        <div className="journal-actions">
                          <button
                            className="view-btn"
                            onClick={() => {
                              setEditingJournal(entry)
                              setShowViewJournal(true)
                            }}
                            title="View Entry"
                          >
                            <i className="fas fa-eye"></i>
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteJournal(entry._id)}
                            title="Delete Entry"
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </div>
                      
                      <div className="journal-content">
                        <p>{entry.content.length > 200 ? `${entry.content.substring(0, 200)}...` : entry.content}</p>
                      </div>

                      {/* Quick Stats */}
                      <div className="entry-stats">
                        <div className="stat-item">
                          <i className="fas fa-clock"></i>
                          <span>{new Date(entry.createdAt).toLocaleTimeString('en-US', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}</span>
                        </div>
                        {entry.challenges && entry.challenges.length > 0 && entry.challenges[0] && (
                          <div className="stat-item challenges">
                            <i className="fas fa-exclamation-circle"></i>
                            <span>{entry.challenges.filter(item => item.trim()).length} challenges</span>
                          </div>
                        )}
                        {entry.achievements && entry.achievements.length > 0 && entry.achievements[0] && (
                          <div className="stat-item achievements">
                            <i className="fas fa-trophy"></i>
                            <span>{entry.achievements.filter(item => item.trim()).length} achievements</span>
                          </div>
                        )}
                        {entry.tomorrowGoals && entry.tomorrowGoals.length > 0 && entry.tomorrowGoals[0] && (
                          <div className="stat-item goals">
                            <i className="fas fa-bullseye"></i>
                            <span>{entry.tomorrowGoals.filter(item => item.trim()).length} goals</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {journalPagination.pages > 1 && (
                <div className="pagination">
                  <button 
                    className="page-btn"
                    onClick={() => setJournalFilters({...journalFilters, page: Math.max(1, journalFilters.page - 1)})}
                    disabled={journalFilters.page === 1}
                  >
                    <i className="fas fa-chevron-left"></i>
                    Previous
                  </button>
                  
                  <div className="page-info">
                    Page {journalFilters.page} of {journalPagination.pages}
                  </div>
                  
                  <button 
                    className="page-btn"
                    onClick={() => setJournalFilters({...journalFilters, page: Math.min(journalPagination.pages, journalFilters.page + 1)})}
                    disabled={journalFilters.page === journalPagination.pages}
                  >
                    Next
                    <i className="fas fa-chevron-right"></i>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeSection === 'goals' && (
            <div className="dashboard-content">
              <div className="section-header">
                <h2>My Goals</h2>
                <div className="goals-controls">
                  <div className="filter-controls">
                    <select 
                      className="filter-select"
                      value={activeGoalCategory}
                      onChange={(e) => {
                        setActiveGoalCategory(e.target.value)
                        fetchGoals(e.target.value, activeGoalStatus)
                      }}
                    >
                      <option value="all">All Categories</option>
                      <option value="personal">Personal</option>
                      <option value="health">Health</option>
                      <option value="productivity">Productivity</option>
                      <option value="study">Study</option>
                      <option value="fitness">Fitness</option>
                      <option value="career">Career</option>
                      <option value="financial">Financial</option>
                    </select>
                    
                    <select 
                      className="filter-select"
                      value={activeGoalStatus}
                      onChange={(e) => {
                        setActiveGoalStatus(e.target.value)
                        fetchGoals(activeGoalCategory, e.target.value)
                      }}
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="paused">Paused</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  
                  <button 
                    className="add-goal-btn"
                    onClick={() => setShowAddGoal(true)}
                  >
                    <i className="fas fa-plus"></i>
                    Add Goal
                  </button>
                </div>
              </div>

              {/* Goals Overview Stats */}
              {goalAnalytics && (
                <div className="goals-overview">
                  <div className="overview-card">
                    <div className="overview-icon">
                      <i className="fas fa-target"></i>
                    </div>
                    <div className="overview-content">
                      <h3>{goalAnalytics.totalGoals || 0}</h3>
                      <p>Total Goals</p>
                      <span className="trend positive">
                        {goalAnalytics.completedGoals || 0} completed
                      </span>
                    </div>
                  </div>
                  
                  <div className="overview-card">
                    <div className="overview-icon">
                      <i className="fas fa-clock"></i>
                    </div>
                    <div className="overview-content">
                      <h3>{goalAnalytics.upcomingDeadlines?.length || 0}</h3>
                      <p>Upcoming Deadlines</p>
                      <span className="trend neutral">
                        Next 30 days
                      </span>
                    </div>
                  </div>
                  
                  <div className="overview-card">
                    <div className="overview-icon">
                      <i className="fas fa-trophy"></i>
                    </div>
                    <div className="overview-content">
                      <h3>{goalAnalytics.recentAchievements?.length || 0}</h3>
                      <p>Recent Achievements</p>
                      <span className="trend positive">
                        This month
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Goals Grid */}
              {goals.length === 0 ? (
                <div className="no-goals">
                  <i className="fas fa-bullseye no-goals-icon"></i>
                  <h4>No goals yet</h4>
                  <p>Set your first goal and start achieving your dreams!</p>
                  <button 
                    className="btn primary"
                    onClick={() => setShowAddGoal(true)}
                  >
                    Create Your First Goal
                  </button>
                </div>
              ) : (
                <div className="goals-grid">
                  {goals.map(goal => {
                    const progressPercentage = getGoalProgressPercentage(goal)
                    const statusColor = getGoalStatusColor(goal)
                    const daysRemaining = getDaysRemaining(goal.targetDate)
                    const isOverdue = isGoalOverdue(goal)
                    
                    return (
                      <div 
                        key={goal._id} 
                        className={`goal-card ${goal.status} ${isOverdue ? 'overdue' : ''}`}
                        style={{ borderLeftColor: statusColor }}
                      >
                        <div className="goal-header">
                          <div className="goal-title-section">
                            <h4>{goal.title}</h4>
                            <div className="goal-meta">
                              <span className={`goal-category ${goal.category}`}>
                                <i className={`fas ${getCategoryIcon(goal.category)}`}></i>
                                {goal.category}
                              </span>
                              <span className={`goal-priority ${goal.priority}`}>
                                <i className="fas fa-flag"></i>
                                {goal.priority}
                              </span>
                              <span className={`goal-status ${goal.status}`}>
                                <i className={`fas ${
                                  goal.status === 'completed' ? 'fa-check-circle' :
                                  goal.status === 'paused' ? 'fa-pause-circle' :
                                  goal.status === 'cancelled' ? 'fa-times-circle' :
                                  'fa-play-circle'
                                }`}></i>
                                {goal.status}
                              </span>
                            </div>
                          </div>
                          
                          <div className="goal-actions">
                            <button
                              className="progress-btn"
                              onClick={() => {
                                setProgressGoal(goal)
                                setProgressUpdate({ value: '', notes: '' })
                                setShowProgressModal(true)
                              }}
                              disabled={goal.status === 'completed' || goal.status === 'cancelled'}
                              title="Update Progress"
                            >
                              <i className="fas fa-plus"></i>
                            </button>
                            <button
                              className="delete-btn"
                              onClick={() => handleDeleteGoal(goal._id)}
                              title="Delete Goal"
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </div>
                        
                        {goal.description && (
                          <p className="goal-description">{goal.description}</p>
                        )}

                        {/* Progress Section */}
                        <div className="goal-progress-section">
                          <div className="progress-info">
                            <div className="progress-values">
                              <span className="current-value">{goal.currentValue}</span>
                              <span className="separator">/</span>
                              <span className="target-value">{goal.targetValue}</span>
                            </div>
                            <div className="progress-percentage">
                              {progressPercentage}%
                            </div>
                          </div>
                          
                          <div className="progress-bar-container">
                            <div className="progress-bar">
                              <div 
                                className="progress-fill"
                                style={{ 
                                  width: `${progressPercentage}%`,
                                  backgroundColor: statusColor
                                }}
                              >
                                <div className="progress-shine"></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Timeline Info */}
                        <div className="goal-timeline">
                          <div className="timeline-item">
                            <i className="fas fa-calendar-plus"></i>
                            <span>Created: {new Date(goal.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="timeline-item">
                            <i className={`fas ${isOverdue ? 'fa-exclamation-triangle' : 'fa-calendar-check'}`}></i>
                            <span className={isOverdue ? 'overdue-text' : ''}>
                              Target: {new Date(goal.targetDate).toLocaleDateString()}
                              {daysRemaining > 0 && !isOverdue && (
                                <span className="days-remaining"> ({daysRemaining} days left)</span>
                              )}
                              {isOverdue && (
                                <span className="overdue-badge">OVERDUE</span>
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Milestones */}
                        {goal.milestones && goal.milestones.length > 0 && (
                          <div className="goal-milestones">
                            <h5>Milestones</h5>
                            <div className="milestones-list">
                              {goal.milestones.slice(0, 3).map((milestone, index) => (
                                <div 
                                  key={index} 
                                  className={`milestone ${milestone.isCompleted ? 'completed' : ''}`}
                                >
                                  <i className={`fas ${milestone.isCompleted ? 'fa-check-circle' : 'fa-circle'}`}></i>
                                  <span>{milestone.title}</span>
                                  <span className="milestone-value">({milestone.targetValue})</span>
                                </div>
                              ))}
                              {goal.milestones.length > 3 && (
                                <div className="milestone more">
                                  <i className="fas fa-ellipsis-h"></i>
                                  <span>+{goal.milestones.length - 3} more</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Achievement Badge */}
                        {goal.status === 'completed' && (
                          <div className="achievement-badge">
                            <i className="fas fa-trophy"></i>
                            <span>Goal Achieved!</span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {activeSection === 'videos' && (
            <div className="dashboard-content">
              <div className="section-header">
                <h2>Video Tutorials</h2>
                <p className="section-description">Learn effective habit-building strategies and techniques</p>
              </div>

              {/* Video Categories */}
              <div className="video-categories">
                <button 
                  className={`category-btn ${activeVideoCategory === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveVideoCategory('all')}
                >
                  <i className="fas fa-th"></i>
                  All Videos
                </button>
                <button 
                  className={`category-btn ${activeVideoCategory === 'Getting Started' ? 'active' : ''}`}
                  onClick={() => setActiveVideoCategory('Getting Started')}
                >
                  <i className="fas fa-rocket"></i>
                  Getting Started
                </button>
                <button 
                  className={`category-btn ${activeVideoCategory === 'Psychology' ? 'active' : ''}`}
                  onClick={() => setActiveVideoCategory('Psychology')}
                >
                  <i className="fas fa-brain"></i>
                  Psychology
                </button>
                <button 
                  className={`category-btn ${activeVideoCategory === 'Advanced Tips' ? 'active' : ''}`}
                  onClick={() => setActiveVideoCategory('Advanced Tips')}
                >
                  <i className="fas fa-chart-line"></i>
                  Advanced Tips
                </button>
              </div>

              {/* Video Grid */}
              <div className="videos-grid">
                {getFilteredVideos().map(video => (
                  <div key={video.id} className="video-card">
                    <div className="video-thumbnail">
                      <iframe
                        src={video.embedUrl}
                        title={video.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                    <div className="video-info">
                      <h4>{video.title}</h4>
                      <p className="video-description">
                        {video.description}
                      </p>
                      <div className="video-meta">
                        <span className="video-duration">
                          <i className="fas fa-clock"></i>
                          {video.duration}
                        </span>
                        <span className="video-category">
                          <i className="fas fa-tag"></i>
                          {video.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Show message if no videos in category */}
              {getFilteredVideos().length === 0 && (
                <div className="no-videos">
                  <i className="fas fa-video no-videos-icon"></i>
                  <h4>No videos in this category</h4>
                  <p>Try selecting a different category</p>
                </div>
              )}

              {/* Video Tips Section */}
              <div className="video-tips-section">
                <h3>Quick Tips from the Videos</h3>
                <div className="tips-grid">
                  <div className="tip-card">
                    <div className="tip-icon">
                      <i className="fas fa-lightbulb"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Start Small</h4>
                      <p>Begin with tiny habits that take less than 2 minutes to complete</p>
                    </div>
                  </div>
                  
                  <div className="tip-card">
                    <div className="tip-icon">
                      <i className="fas fa-link"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Stack Your Habits</h4>
                      <p>Link new habits to existing routines for better consistency</p>
                    </div>
                  </div>
                  
                  <div className="tip-card">
                    <div className="tip-icon">
                      <i className="fas fa-chart-line"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Track Everything</h4>
                      <p>What gets measured gets improved - track your progress daily</p>
                    </div>
                  </div>
                  
                  <div className="tip-card">
                    <div className="tip-icon">
                      <i className="fas fa-users"></i>
                    </div>
                    <div className="tip-content">
                      <h4>Environment Matters</h4>
                      <p>Design your environment to make good habits easier and bad habits harder</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'calendar' && (
            <div className="dashboard-content">
              <div className="section-header">
                <h2>Habit Calendar</h2>
                <div className="calendar-controls">
                  <div className="calendar-navigation">
                    <button 
                      className="nav-btn prev"
                      onClick={() => navigateMonth(-1)}
                      disabled={calendarAnimating}
                    >
                      <i className="fas fa-chevron-left"></i>
                    </button>
                    <div className="current-month">
                      <h3>{currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
                    </div>
                    <button 
                      className="nav-btn next"
                      onClick={() => navigateMonth(1)}
                      disabled={calendarAnimating}
                    >
                      <i className="fas fa-chevron-right"></i>
                    </button>
                  </div>
                </div>
              </div>

              <div className="calendar-container">
                <div className={`calendar-grid ${calendarAnimating ? 'animating' : ''}`}>
                  {/* Calendar Header */}
                  <div className="calendar-header">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="calendar-header-day">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Days */}
                  <div className="calendar-body">
                    {getDaysInMonth(currentDate).map((date, index) => {
                      const dateKey = date ? date.toISOString().split('T')[0] : null
                      const dayData = dateKey ? calendarHabits[dateKey] : null
                      
                      // Log day 21 specifically
                      if (date && date.getDate() === 21) {
                        console.log('🎯 Rendering Day 21:', {
                          index,
                          date: date.toDateString(),
                          dateKey,
                          hasDayData: !!dayData,
                          className: getDateClassName(date)
                        })
                      }
                      
                      return (
                        <div
                          key={index}
                          className={getDateClassName(date)}
                          onClick={() => selectDate(date)}
                          style={{
                            animationDelay: `${index * 20}ms`
                          }}
                        >
                          {date && (
                            <>
                              <div className="day-number">
                                {date.getDate()}
                              </div>
                              
                              {dayData && dayData.total > 0 && (
                                <div className="day-progress">
                                  <div className="progress-ring">
                                    <svg className="progress-svg" viewBox="0 0 36 36">
                                      <path
                                        className="progress-bg"
                                        d="M18 2.0845
                                          a 15.9155 15.9155 0 0 1 0 31.831
                                          a 15.9155 15.9155 0 0 1 0 -31.831"
                                      />
                                      <path
                                        className="progress-bar"
                                        strokeDasharray={`${dayData.completionRate}, 100`}
                                        d="M18 2.0845
                                          a 15.9155 15.9155 0 0 1 0 31.831
                                          a 15.9155 15.9155 0 0 1 0 -31.831"
                                      />
                                    </svg>
                                    <div className="progress-text">
                                      {dayData.completionRate}%
                                    </div>
                                  </div>
                                  
                                  <div className="habit-dots">
                                    {dayData.habits.slice(0, 4).map((habit, habitIndex) => {
                                      const isCompleted = dayData.completed.some(c => c._id === habit._id)
                                      return (
                                        <div
                                          key={habit._id}
                                          className={`habit-dot ${isCompleted ? 'completed' : 'pending'} ${habit.category}`}
                                          title={`${habit.name} - ${isCompleted ? 'Completed' : 'Pending'}`}
                                        />
                                      )
                                    })}
                                    {dayData.habits.length > 4 && (
                                      <div className="habit-dot more">
                                        +{dayData.habits.length - 4}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {dayData && dayData.isToday && (
                                <div className="today-indicator">
                                  <div className="pulse-ring"></div>
                                </div>
                              )}

                              {dayData && dayData.completionRate === 100 && dayData.total > 0 && (
                                <div className="perfect-day">
                                  <i className="fas fa-crown"></i>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Habit Details Modal */}
          {showHabitDetails && (
            <div className="modal-overlay" onClick={() => setShowHabitDetails(false)}>
              <div className="modal habit-details-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>
                    <i className="fas fa-calendar-day"></i>
                    {selectedDate.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </h3>
                  <button 
                    className="close-btn"
                    onClick={() => setShowHabitDetails(false)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                
                <div className="modal-body">
                  {selectedDateHabits.length > 0 ? (
                    <div className="habits-list">
                      {selectedDateHabits.map(habit => {
                        const dateKey = selectedDate.toISOString().split('T')[0]
                        const dayData = calendarHabits[dateKey]
                        const isCompleted = dayData?.completed.some(c => c._id === habit._id)
                        
                        return (
                          <div key={habit._id} className={`habit-item ${isCompleted ? 'completed' : 'pending'}`}>
                            <div className="habit-status">
                              <i className={`fas ${isCompleted ? 'fa-check-circle' : 'fa-clock'}`}></i>
                            </div>
                            <div className="habit-info">
                              <h4>{habit.name}</h4>
                              <p>{habit.description || 'No description'}</p>
                              <div className="habit-meta">
                                <span className={`category-badge ${habit.category}`}>
                                  <i className={`fas ${getCategoryIcon(habit.category)}`}></i>
                                  {habit.category}
                                </span>
                                <span className={`priority-badge ${habit.priority}`}>
                                  <i className="fas fa-flag"></i>
                                  {habit.priority}
                                </span>
                                <span className="frequency-badge">
                                  <i className="fas fa-repeat"></i>
                                  {habit.frequency}
                                </span>
                              </div>
                            </div>
                            <div className="habit-actions">
                              {!isCompleted && !dayData?.isPast && (
                                <button
                                  className="complete-btn"
                                  onClick={() => handleCompleteHabit(habit._id)}
                                >
                                  <i className="fas fa-check"></i>
                                  Complete
                                </button>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="no-habits">
                      <i className="fas fa-calendar-times"></i>
                      <h4>No habits scheduled</h4>
                      <p>No habits are scheduled for this day.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'analytics' && (
            <div className="dashboard-content">
              <div className="section-header">
                <h2>Analytics & Progress</h2>
                <div className="analytics-filters">
                  <button 
                    className="refresh-btn"
                    onClick={calculateRealTimeAnalytics}
                    title="Refresh Analytics"
                  >
                    <i className="fas fa-sync-alt"></i>
                    Refresh
                  </button>
                </div>
              </div>
              
              <div className="analytics-content">
                {/* Real-time Overview Stats */}
                <div className="analytics-overview">
                  <div className="overview-card real-time">
                    <div className="overview-icon today">
                      <i className="fas fa-calendar-day"></i>
                    </div>
                    <div className="overview-content">
                      <h3>{realTimeStats.todayProgress}%</h3>
                      <p>Today's Progress</p>
                      <span className={`trend ${realTimeStats.todayProgress >= 70 ? 'positive' : realTimeStats.todayProgress >= 40 ? 'neutral' : 'negative'}`}>
                        {dailyAnalytics.completed}/{dailyAnalytics.total} completed
                      </span>
                    </div>
                    <div className="live-indicator">
                      <span className="live-dot"></span>
                      LIVE
                    </div>
                  </div>
                  
                  <div className="overview-card real-time">
                    <div className="overview-icon weekly">
                      <i className="fas fa-calendar-week"></i>
                    </div>
                    <div className="overview-content">
                      <h3>{realTimeStats.weeklyAverage}%</h3>
                      <p>Weekly Average</p>
                      <span className={`trend ${realTimeStats.weeklyAverage >= 70 ? 'positive' : realTimeStats.weeklyAverage >= 40 ? 'neutral' : 'negative'}`}>
                        Best day: {realTimeStats.bestPerformanceDay}
                      </span>
                    </div>
                    <div className="live-indicator">
                      <span className="live-dot"></span>
                      LIVE
                    </div>
                  </div>
                  
                  <div className="overview-card real-time">
                    <div className="overview-icon streak">
                      <i className="fas fa-fire"></i>
                    </div>
                    <div className="overview-content">
                      <h3>{realTimeStats.longestStreak}</h3>
                      <p>Longest Streak</p>
                      <span className={`trend ${realTimeStats.currentStreak > 0 ? 'positive' : 'neutral'}`}>
                        Current: {realTimeStats.currentStreak} days
                      </span>
                    </div>
                    <div className="live-indicator">
                      <span className="live-dot"></span>
                      LIVE
                    </div>
                  </div>
                </div>

                {/* Charts Section */}
                <div className="charts-grid">
                  {/* Daily Progress Pie Chart */}
                  <div className="chart-card">
                    <div className="chart-header">
                      <h3>Today's Progress</h3>
                      <p>Real-time habit completion status</p>
                      <div className="chart-time">
                        <i className="fas fa-clock"></i>
                        Updated: {new Date().toLocaleTimeString()}
                      </div>
                    </div>
                    <div className="pie-chart-container">
                      <div 
                        className="pie-chart real-time-pie"
                        style={{
                          background: `conic-gradient(
                            #10b981 0% ${dailyAnalytics.percentage}%, 
                            rgba(255, 255, 255, 0.1) ${dailyAnalytics.percentage}% 100%
                          )`
                        }}
                      >
                        <div className="pie-center">
                          <span className="pie-percentage">{dailyAnalytics.percentage}%</span>
                          <span className="pie-label">Completed</span>
                        </div>
                      </div>
                      <div className="pie-legend">
                        <div className="legend-item">
                          <span className="legend-color" style={{ backgroundColor: '#10b981' }}></span>
                          <span>Completed ({dailyAnalytics.completed})</span>
                        </div>
                        <div className="legend-item">
                          <span className="legend-color" style={{ backgroundColor: 'rgba(255, 255, 255, 0.3)' }}></span>
                          <span>Pending ({dailyAnalytics.pending})</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Weekly Progress Bar Chart */}
                  <div className="chart-card">
                    <div className="chart-header">
                      <h3>Weekly Progress</h3>
                      <p>Daily completion rates over the past 7 days</p>
                      <div className="chart-time">
                        <i className="fas fa-calendar-week"></i>
                        Week of {weeklyChartData[0]?.date ? new Date(weeklyChartData[0].date).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                    <div className="bar-chart-container">
                      <div className="bar-chart weekly-chart">
                        {weeklyChartData.map((day, index) => (
                          <div key={index} className="bar-item">
                            <div className="bar-stack" style={{ height: '150px' }}>
                              <div 
                                className={`bar ${day.percentage >= 70 ? 'completed' : day.percentage >= 40 ? 'partial' : 'low'}`}
                                style={{ 
                                  height: `${Math.max(day.percentage, 5)}%`,
                                  backgroundColor: day.percentage >= 70 ? '#10b981' : day.percentage >= 40 ? '#f59e0b' : '#ef4444'
                                }}
                                title={`${day.day}: ${day.completed}/${day.total} habits (${day.percentage}%)`}
                              >
                                <div className="bar-tooltip">
                                  <div className="tooltip-content">
                                    <strong>{day.day}</strong><br/>
                                    {day.completed}/{day.total} habits<br/>
                                    {day.percentage}% complete
                                  </div>
                                </div>
                              </div>
                            </div>
                            <span className="bar-label">{day.day}</span>
                            <span className="bar-value">{day.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Monthly Progress Line Chart */}
                  <div className="chart-card full-width">
                    <div className="chart-header">
                      <h3>Monthly Progress Trend</h3>
                      <p>Daily completion percentages throughout the month with detailed analytics</p>
                      <div className="chart-time">
                        <i className="fas fa-chart-line"></i>
                        {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </div>
                      <div className="chart-stats">
                        <div className="chart-stat">
                          <span className="stat-label">Average:</span>
                          <span className="stat-value">
                            {monthlyChartData.length > 0 ? 
                              Math.round(monthlyChartData.reduce((sum, day) => sum + day.percentage, 0) / monthlyChartData.length) : 0
                            }%
                          </span>
                        </div>
                        <div className="chart-stat">
                          <span className="stat-label">Best Day:</span>
                          <span className="stat-value">
                            {monthlyChartData.length > 0 ? 
                              Math.max(...monthlyChartData.map(d => d.percentage)) : 0
                            }%
                          </span>
                        </div>
                        <div className="chart-stat">
                          <span className="stat-label">Trend:</span>
                          <span className={`stat-value ${
                            monthlyChartData.length > 1 && 
                            monthlyChartData[monthlyChartData.length - 1].percentage > monthlyChartData[0].percentage ? 
                            'positive' : 'negative'
                          }`}>
                            {monthlyChartData.length > 1 ? 
                              (monthlyChartData[monthlyChartData.length - 1].percentage > monthlyChartData[0].percentage ? '↗' : '↘') : '→'
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="line-chart-container">
                      <div className="line-chart">
                        <svg className="line-svg" viewBox="0 0 900 280">
                          <defs>
                            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 0.3 }} />
                              <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 0.05 }} />
                            </linearGradient>
                            <linearGradient id="lineStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" style={{ stopColor: '#60a5fa', stopOpacity: 1 }} />
                              <stop offset="50%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
                              <stop offset="100%" style={{ stopColor: '#1d4ed8', stopOpacity: 1 }} />
                            </linearGradient>
                            <filter id="glow">
                              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                              <feMerge> 
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                              </feMerge>
                            </filter>
                          </defs>
                          
                          {/* Chart background */}
                          <rect x="70" y="20" width="780" height="200" fill="rgba(255,255,255,0.02)" rx="8"/>
                          
                          {/* Horizontal grid lines */}
                          {[0, 20, 40, 60, 80, 100].map(y => (
                            <g key={y}>
                              <line 
                                x1="70" 
                                y1={220 - (y * 2)} 
                                x2="850" 
                                y2={220 - (y * 2)} 
                                stroke={y === 0 ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.1)"} 
                                strokeWidth={y === 0 ? "2" : "1"}
                                strokeDasharray={y === 0 ? "none" : "2,2"}
                              />
                              {/* Y-axis labels */}
                              <text 
                                x="60" 
                                y={225 - (y * 2)} 
                                fill="rgba(255,255,255,0.8)" 
                                fontSize="11" 
                                textAnchor="end"
                                fontWeight="500"
                              >
                                {y}%
                              </text>
                            </g>
                          ))}
                          
                          {/* Vertical grid lines */}
                          {monthlyChartData.map((day, index) => {
                            if (index % 5 === 0 || index === monthlyChartData.length - 1) {
                              const x = 70 + (index * (780 / Math.max(monthlyChartData.length - 1, 1)))
                              return (
                                <g key={`grid-${index}`}>
                                  <line 
                                    x1={x} 
                                    y1="20" 
                                    x2={x} 
                                    y2="220" 
                                    stroke="rgba(255,255,255,0.1)" 
                                    strokeWidth="1"
                                    strokeDasharray="2,2"
                                  />
                                  {/* X-axis labels */}
                                  <text 
                                    x={x} 
                                    y="240" 
                                    fill="rgba(255,255,255,0.8)" 
                                    fontSize="11" 
                                    textAnchor="middle"
                                    fontWeight="500"
                                  >
                                    {day.day}
                                  </text>
                                </g>
                              )
                            }
                            return null
                          })}
                          
                          {/* Area under the curve */}
                          {monthlyChartData.length > 1 && (
                            <path
                              d={`M 70,220 ${monthlyChartData.map((day, index) => 
                                `L ${70 + (index * (780 / (monthlyChartData.length - 1)))},${220 - (day.percentage * 2)}`
                              ).join(' ')} L ${70 + ((monthlyChartData.length - 1) * (780 / (monthlyChartData.length - 1)))},220 Z`}
                              fill="url(#lineGradient)"
                              opacity="0.6"
                            />
                          )}
                          
                          {/* Main data line */}
                          {monthlyChartData.length > 1 && (
                            <path
                              d={`M ${monthlyChartData.map((day, index) => 
                                `${70 + (index * (780 / (monthlyChartData.length - 1)))},${220 - (day.percentage * 2)}`
                              ).join(' L ')}`}
                              fill="none"
                              stroke="url(#lineStroke)"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              filter="url(#glow)"
                            />
                          )}
                          
                          {/* Data points */}
                          {monthlyChartData.map((day, index) => {
                            const x = 70 + (index * (780 / Math.max(monthlyChartData.length - 1, 1)))
                            const y = 220 - (day.percentage * 2)
                            const isHighlight = day.percentage >= 80 || day.percentage <= 20
                            
                            return (
                              <g key={index}>
                                {/* Outer glow circle */}
                                <circle
                                  cx={x}
                                  cy={y}
                                  r="8"
                                  fill="rgba(59, 130, 246, 0.2)"
                                  opacity="0.6"
                                />
                                {/* Main data point */}
                                <circle
                                  cx={x}
                                  cy={y}
                                  r="5"
                                  fill={isHighlight ? (day.percentage >= 80 ? "#10b981" : "#ef4444") : "#3b82f6"}
                                  stroke="white"
                                  strokeWidth="2"
                                  filter="url(#glow)"
                                  className="data-point"
                                >
                                  <title>{`Day ${day.day}: ${day.completed}/${day.total} habits (${day.percentage}%)`}</title>
                                </circle>
                                {/* Value label on hover */}
                                <text
                                  x={x}
                                  y={y - 15}
                                  fill="white"
                                  fontSize="10"
                                  textAnchor="middle"
                                  fontWeight="600"
                                  className="data-label"
                                  opacity="0"
                                >
                                  {day.percentage}%
                                </text>
                              </g>
                            )
                          })}
                          
                          {/* Axis lines */}
                          <line x1="70" y1="220" x2="850" y2="220" stroke="rgba(255,255,255,0.4)" strokeWidth="2"/>
                          <line x1="70" y1="20" x2="70" y2="220" stroke="rgba(255,255,255,0.4)" strokeWidth="2"/>
                          
                          {/* Axis titles */}
                          <text x="460" y="265" fill="rgba(255,255,255,0.9)" fontSize="12" textAnchor="middle" fontWeight="600">
                            Days of the Month
                          </text>
                          <text x="25" y="120" fill="rgba(255,255,255,0.9)" fontSize="12" textAnchor="middle" fontWeight="600" transform="rotate(-90, 25, 120)">
                            Completion Rate (%)
                          </text>
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>



                {/* Insights Section */}
                <div className="insights-section">
                  <h3>Insights & Recommendations</h3>
                  <div className="insights-grid">
                    <div className="insight-card performance">
                      <div className="insight-icon">
                        <i className="fas fa-chart-line"></i>
                      </div>
                      <div className="insight-content">
                        <h4>Performance Analysis</h4>
                        <p>
                          Your completion rate is <strong>{realTimeStats.todayProgress}%</strong> today. 
                          {realTimeStats.todayProgress >= 70 ? 
                            " Excellent work! You're on track for a great day." :
                            realTimeStats.todayProgress >= 40 ?
                            " You're doing well, but there's room for improvement." :
                            " Consider focusing on your high-priority habits first."
                          }
                        </p>
                      </div>
                    </div>
                    
                    <div className="insight-card timing">
                      <div className="insight-icon">
                        <i className="fas fa-clock"></i>
                      </div>
                      <div className="insight-content">
                        <h4>Optimal Timing</h4>
                        <p>
                          Your best performance day is <strong>{realTimeStats.bestPerformanceDay}</strong>. 
                          Consider scheduling challenging habits on this day for better success rates.
                        </p>
                      </div>
                    </div>
                    
                    <div className="insight-card improvement">
                      <div className="insight-icon">
                        <i className="fas fa-target"></i>
                      </div>
                      <div className="insight-content">
                        <h4>Focus Areas</h4>
                        <p>
                          {habits.filter(h => h.category === 'fitness').length > 0 && 
                           habits.filter(h => h.category === 'fitness' && isHabitCompletedToday(h)).length === 0 ?
                            "Your fitness habits need attention. Try starting with just 10 minutes today." :
                            "Great job maintaining consistency across all categories!"
                          }
                        </p>
                      </div>
                    </div>
                    
                    <div className="insight-card motivation">
                      <div className="insight-icon">
                        <i className="fas fa-lightbulb"></i>
                      </div>
                      <div className="insight-content">
                        <h4>Motivation Boost</h4>
                        <p>
                          You've completed <strong>{analytics?.totalCompletions || 0}</strong> habits total! 
                          {realTimeStats.longestStreak > 7 ? 
                            ` Your longest streak of ${realTimeStats.longestStreak} days shows your dedication.` :
                            " Focus on building longer streaks for lasting change."
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="dashboard-content">
              <div className="section-header">
                <h2>Profile & Settings</h2>
                <p className="section-description">Manage your account and preferences</p>
              </div>

              {/* Profile Overview Card */}
              <div className="profile-overview-card">
                <div className="profile-banner">
                  <div className="banner-gradient"></div>
                </div>
                <div className="profile-main-info">
                  <div className="profile-avatar-section">
                    <div className="profile-avatar-wrapper">
                      <img 
                        src={profileData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || 'User')}&background=3b82f6&color=fff&size=200`} 
                        alt="Profile" 
                        className="profile-avatar-large"
                      />
                      <button 
                        className="avatar-edit-btn"
                        onClick={() => document.getElementById('avatar-upload').click()}
                        title="Change profile picture"
                      >
                        <i className="fas fa-camera"></i>
                      </button>
                      <input
                        id="avatar-upload"
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleAvatarUpload}
                      />
                    </div>
                    <div className="profile-basic-info">
                      <h3>{profileData.firstName && profileData.lastName ? 
                        `${profileData.firstName} ${profileData.lastName}` : 
                        user?.username || 'User'}
                      </h3>
                      <p className="profile-username">@{user?.username || 'username'}</p>
                      <p className="profile-bio">{profileData.bio || 'No bio added yet'}</p>
                      <div className="profile-stats-mini">
                        <div className="stat-mini">
                          <i className="fas fa-check-circle"></i>
                          <span>{habits.length} Habits</span>
                        </div>
                        <div className="stat-mini">
                          <i className="fas fa-fire"></i>
                          <span>{realTimeStats.currentStreak} Streaks</span>
                        </div>
                        <div className="stat-mini">
                          <i className="fas fa-trophy"></i>
                          <span>{rewards.length} Rewards</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button 
                    className="edit-profile-btn"
                    onClick={() => setShowProfileEdit(true)}
                  >
                    <i className="fas fa-edit"></i>
                    Edit Profile
                  </button>
                </div>
              </div>

              {/* Profile Details Grid */}
              <div className="profile-details-grid">
                {/* Personal Information */}
                <div className="profile-section-card">
                  <div className="section-card-header">
                    <h3>
                      <i className="fas fa-user"></i>
                      Personal Information
                    </h3>
                    <button 
                      className="edit-section-btn"
                      onClick={() => setShowProfileEdit(true)}
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                  </div>
                  <div className="profile-info-list">
                    <div className="info-item">
                      <span className="info-label">
                        <i className="fas fa-envelope"></i>
                        Email
                      </span>
                      <span className="info-value">{user?.email || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">
                        <i className="fas fa-phone"></i>
                        Phone
                      </span>
                      <span className="info-value">{profileData.phone || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">
                        <i className="fas fa-map-marker-alt"></i>
                        Location
                      </span>
                      <span className="info-value">{profileData.location || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">
                        <i className="fas fa-birthday-cake"></i>
                        Birth Date
                      </span>
                      <span className="info-value">
                        {profileData.birthDate ? new Date(profileData.birthDate).toLocaleDateString() : 'Not provided'}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">
                        <i className="fas fa-globe"></i>
                        Website
                      </span>
                      <span className="info-value">
                        {profileData.website ? (
                          <a href={profileData.website} target="_blank" rel="noopener noreferrer">
                            {profileData.website}
                          </a>
                        ) : 'Not provided'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Account Security */}
                <div className="profile-section-card">
                  <div className="section-card-header">
                    <h3>
                      <i className="fas fa-shield-alt"></i>
                      Account Security
                    </h3>
                  </div>
                  <div className="profile-info-list">
                    <div className="info-item">
                      <span className="info-label">
                        <i className="fas fa-key"></i>
                        Password
                      </span>
                      <button 
                        className="change-password-btn"
                        onClick={() => setShowPasswordChange(true)}
                      >
                        Change Password
                      </button>
                    </div>
                    <div className="info-item">
                      <span className="info-label">
                        <i className="fas fa-check-circle"></i>
                        Email Verified
                      </span>
                      <span className={`status-badge ${userSettings.account.emailVerified ? 'verified' : 'unverified'}`}>
                        {userSettings.account.emailVerified ? 'Verified' : 'Not Verified'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Account Actions */}
                <div className="profile-section-card danger-zone">
                  <div className="section-card-header">
                    <h3>
                      <i className="fas fa-exclamation-triangle"></i>
                      Danger Zone
                    </h3>
                  </div>
                  <div className="danger-actions">
                    <button 
                      className="danger-btn"
                      onClick={() => setShowDeleteAccount(true)}
                    >
                      <i className="fas fa-trash-alt"></i>
                      Delete Account
                    </button>
                    <p className="danger-warning">
                      This action cannot be undone. All your data will be permanently deleted.
                    </p>
                  </div>
                </div>
              </div>

              {/* Account Stats */}
              <div className="account-stats-section">
                <h3>Account Statistics</h3>
                <div className="account-stats-grid">
                  <div className="account-stat-card">
                    <div className="stat-icon">
                      <i className="fas fa-calendar-check"></i>
                    </div>
                    <div className="stat-content">
                      <h4>{user?.createdAt ? Math.floor((new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24)) : 0}</h4>
                      <p>Days Active</p>
                    </div>
                  </div>
                  <div className="account-stat-card">
                    <div className="stat-icon">
                      <i className="fas fa-check-double"></i>
                    </div>
                    <div className="stat-content">
                      <h4>{analytics?.totalCompletions || 0}</h4>
                      <p>Total Completions</p>
                    </div>
                  </div>
                  <div className="account-stat-card">
                    <div className="stat-icon">
                      <i className="fas fa-fire-alt"></i>
                    </div>
                    <div className="stat-content">
                      <h4>{realTimeStats.longestStreak}</h4>
                      <p>Longest Streak</p>
                    </div>
                  </div>
                  <div className="account-stat-card">
                    <div className="stat-icon">
                      <i className="fas fa-book"></i>
                    </div>
                    <div className="stat-content">
                      <h4>{journalEntries.length}</h4>
                      <p>Journal Entries</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

          {/* Edit Profile Modal */}
          {showProfileEdit && (
            <div className="modal-overlay" onClick={() => setShowProfileEdit(false)}>
              <div className="modal profile-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Edit Profile</h3>
                  <button 
                    className="close-btn"
                    onClick={() => setShowProfileEdit(false)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                
                <form onSubmit={handleUpdateProfile} className="modal-body">
                  <div className="form-group">
                    <label>Username</label>
                    <input
                      type="text"
                      value={profileData.username}
                      onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                      placeholder="Your username"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>First Name</label>
                      <input
                        type="text"
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                        placeholder="First name"
                      />
                    </div>
                    <div className="form-group">
                      <label>Last Name</label>
                      <input
                        type="text"
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                        placeholder="Last name"
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                      placeholder="your.email@example.com"
                    />
                  </div>

                  <div className="form-group">
                    <label>Bio</label>
                    <textarea
                      value={profileData.bio}
                      onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                      placeholder="Tell us about yourself..."
                      rows="3"
                      maxLength="200"
                    />
                    <div className="char-count">{profileData.bio?.length || 0}/200</div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Phone</label>
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                        placeholder="+1 234 567 8900"
                      />
                    </div>
                    <div className="form-group">
                      <label>Birth Date</label>
                      <input
                        type="date"
                        value={profileData.birthDate}
                        onChange={(e) => setProfileData({...profileData, birthDate: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Location</label>
                    <input
                      type="text"
                      value={profileData.location}
                      onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                      placeholder="City, Country"
                    />
                  </div>

                  <div className="form-group">
                    <label>Website</label>
                    <input
                      type="url"
                      value={profileData.website}
                      onChange={(e) => setProfileData({...profileData, website: e.target.value})}
                      placeholder="https://yourwebsite.com"
                    />
                  </div>
                  
                  <div className="modal-actions">
                    <button 
                      type="button" 
                      className="btn secondary"
                      onClick={() => setShowProfileEdit(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn primary">
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Change Password Modal */}
          {showPasswordChange && (
            <div className="modal-overlay" onClick={() => setShowPasswordChange(false)}>
              <div className="modal password-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Change Password</h3>
                  <button 
                    className="close-btn"
                    onClick={() => setShowPasswordChange(false)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                
                <form onSubmit={handleChangePassword} className="modal-body">
                  <div className="form-group">
                    <label>Current Password *</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                      placeholder="Enter current password"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>New Password *</label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                      placeholder="Enter new password"
                      required
                      minLength="6"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Confirm New Password *</label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      placeholder="Confirm new password"
                      required
                    />
                  </div>

                  <div className="password-requirements">
                    <p>Password must contain:</p>
                    <ul>
                      <li className={passwordData.newPassword.length >= 6 ? 'valid' : ''}>
                        <i className={`fas ${passwordData.newPassword.length >= 6 ? 'fa-check-circle' : 'fa-circle'}`}></i>
                        At least 6 characters
                      </li>
                      <li className={/[A-Z]/.test(passwordData.newPassword) ? 'valid' : ''}>
                        <i className={`fas ${/[A-Z]/.test(passwordData.newPassword) ? 'fa-check-circle' : 'fa-circle'}`}></i>
                        One uppercase letter
                      </li>
                      <li className={/[0-9]/.test(passwordData.newPassword) ? 'valid' : ''}>
                        <i className={`fas ${/[0-9]/.test(passwordData.newPassword) ? 'fa-check-circle' : 'fa-circle'}`}></i>
                        One number
                      </li>
                    </ul>
                  </div>
                  
                  <div className="modal-actions">
                    <button 
                      type="button" 
                      className="btn secondary"
                      onClick={() => setShowPasswordChange(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn primary">
                      Update Password
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Delete Account Modal */}
          {showDeleteAccount && (
            <div className="modal-overlay" onClick={() => setShowDeleteAccount(false)}>
              <div className="modal delete-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header danger">
                  <h3>Delete Account</h3>
                  <button 
                    className="close-btn"
                    onClick={() => setShowDeleteAccount(false)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                
                <form onSubmit={handleDeleteAccount} className="modal-body">
                  <div className="warning-message">
                    <i className="fas fa-exclamation-triangle"></i>
                    <p>This action is permanent and cannot be undone. All your data including habits, goals, journal entries, and progress will be permanently deleted.</p>
                  </div>

                  <div className="form-group">
                    <label>Enter your password to confirm *</label>
                    <input
                      type="password"
                      value={deleteAccountData.password}
                      onChange={(e) => setDeleteAccountData({...deleteAccountData, password: e.target.value})}
                      placeholder="Enter your password"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Type "DELETE" to confirm *</label>
                    <input
                      type="text"
                      value={deleteAccountData.confirmation}
                      onChange={(e) => setDeleteAccountData({...deleteAccountData, confirmation: e.target.value})}
                      placeholder="Type DELETE"
                      required
                    />
                  </div>
                  
                  <div className="modal-actions">
                    <button 
                      type="button" 
                      className="btn secondary"
                      onClick={() => setShowDeleteAccount(false)}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn danger"
                      disabled={deleteAccountData.confirmation !== 'DELETE'}
                    >
                      Delete My Account
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Add Goal Modal */}
          {showAddGoal && (
            <div className="modal-overlay" onClick={() => setShowAddGoal(false)}>
              <div className="modal goal-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Add New Goal</h3>
                  <button 
                    className="close-btn"
                    onClick={() => setShowAddGoal(false)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                
                <form onSubmit={handleAddGoal} className="modal-body">
                  <div className="form-group">
                    <label>Goal Title *</label>
                    <input
                      type="text"
                      value={newGoal.title}
                      onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                      placeholder="e.g., Lose 10 pounds"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={newGoal.description}
                      onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                      placeholder="Describe your goal..."
                      rows="3"
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Category</label>
                      <select
                        value={newGoal.category}
                        onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
                      >
                        <option value="personal">Personal</option>
                        <option value="health">Health</option>
                        <option value="productivity">Productivity</option>
                        <option value="study">Study</option>
                        <option value="fitness">Fitness</option>
                        <option value="career">Career</option>
                        <option value="financial">Financial</option>
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Priority</label>
                      <select
                        value={newGoal.priority}
                        onChange={(e) => setNewGoal({...newGoal, priority: e.target.value})}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Target Value *</label>
                    <input
                      type="number"
                      value={newGoal.targetValue}
                      onChange={(e) => setNewGoal({...newGoal, targetValue: e.target.value})}
                      placeholder="e.g., 10"
                      required
                      min="1"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Target Date *</label>
                    <input
                      type="date"
                      value={newGoal.targetDate}
                      onChange={(e) => setNewGoal({...newGoal, targetDate: e.target.value})}
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  
                  <div className="modal-actions">
                    <button 
                      type="button" 
                      className="btn secondary"
                      onClick={() => setShowAddGoal(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn primary">
                      Add Goal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Progress Update Modal */}
          {showProgressModal && progressGoal && (
            <div className="modal-overlay" onClick={() => setShowProgressModal(false)}>
              <div className="modal progress-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Update Progress</h3>
                  <button 
                    className="close-btn"
                    onClick={() => setShowProgressModal(false)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                
                <div className="modal-body">
                  <div className="goal-info">
                    <h4>{progressGoal.title}</h4>
                    <p>Current: {progressGoal.currentValue} / {progressGoal.targetValue}</p>
                    <div className="current-progress">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ 
                            width: `${getGoalProgressPercentage(progressGoal)}%`,
                            backgroundColor: getGoalStatusColor(progressGoal)
                          }}
                        ></div>
                      </div>
                      <span>{getGoalProgressPercentage(progressGoal)}%</span>
                    </div>
                  </div>
                  
                  <form onSubmit={(e) => {
                    e.preventDefault()
                    handleUpdateGoalProgress(progressGoal._id, parseFloat(progressUpdate.value), progressUpdate.notes)
                  }}>
                    <div className="form-group">
                      <label>Add Progress Value *</label>
                      <input
                        type="number"
                        value={progressUpdate.value}
                        onChange={(e) => setProgressUpdate({...progressUpdate, value: e.target.value})}
                        placeholder="Add progress value..."
                        required
                        min="0.1"
                        step="0.1"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Notes (optional)</label>
                      <textarea
                        value={progressUpdate.notes}
                        onChange={(e) => setProgressUpdate({...progressUpdate, notes: e.target.value})}
                        placeholder="Add notes about your progress..."
                        rows="3"
                      />
                    </div>
                    
                    <div className="modal-actions">
                      <button 
                        type="button" 
                        className="btn secondary"
                        onClick={() => setShowProgressModal(false)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn primary">
                        Update Progress
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Add Habit Modal */}
      {showAddHabit && (
        <div className="modal-overlay" onClick={() => setShowAddHabit(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Habit</h3>
              <button 
                className="close-btn"
                onClick={() => setShowAddHabit(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <form onSubmit={handleAddHabit} className="modal-body">
              <div className="form-group">
                <label>Habit Name *</label>
                <input
                  type="text"
                  value={newHabit.name}
                  onChange={(e) => setNewHabit({...newHabit, name: e.target.value})}
                  placeholder="e.g., Drink 8 glasses of water"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newHabit.description}
                  onChange={(e) => setNewHabit({...newHabit, description: e.target.value})}
                  placeholder="Describe your habit..."
                  rows="3"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Frequency</label>
                  <select
                    value={newHabit.frequency}
                    onChange={(e) => setNewHabit({...newHabit, frequency: e.target.value})}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={newHabit.category}
                    onChange={(e) => setNewHabit({...newHabit, category: e.target.value})}
                  >
                    <option value="personal">Personal</option>
                    <option value="health">Health</option>
                    <option value="productivity">Productivity</option>
                    <option value="study">Study</option>
                    <option value="fitness">Fitness</option>
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={newHabit.priority}
                    onChange={(e) => setNewHabit({...newHabit, priority: e.target.value})}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Reminder Time *</label>
                  <input
                    type="time"
                    value={newHabit.reminderTime}
                    onChange={(e) => setNewHabit({...newHabit, reminderTime: e.target.value})}
                    required
                  />
                </div>
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn secondary"
                  onClick={() => setShowAddHabit(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn primary">
                  Add Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Habit Modal */}
      {showEditHabit && (
        <div className="modal-overlay" onClick={() => setShowEditHabit(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Habit</h3>
              <button 
                className="close-btn"
                onClick={() => setShowEditHabit(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <form onSubmit={handleUpdateHabit} className="modal-body">
              <div className="form-group">
                <label>Habit Name *</label>
                <input
                  type="text"
                  value={newHabit.name}
                  onChange={(e) => setNewHabit({...newHabit, name: e.target.value})}
                  placeholder="e.g., Drink 8 glasses of water"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newHabit.description}
                  onChange={(e) => setNewHabit({...newHabit, description: e.target.value})}
                  placeholder="Describe your habit..."
                  rows="3"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Frequency</label>
                  <select
                    value={newHabit.frequency}
                    onChange={(e) => setNewHabit({...newHabit, frequency: e.target.value})}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={newHabit.category}
                    onChange={(e) => setNewHabit({...newHabit, category: e.target.value})}
                  >
                    <option value="personal">Personal</option>
                    <option value="health">Health</option>
                    <option value="productivity">Productivity</option>
                    <option value="study">Study</option>
                    <option value="fitness">Fitness</option>
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={newHabit.priority}
                    onChange={(e) => setNewHabit({...newHabit, priority: e.target.value})}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Reminder Time *</label>
                  <input
                    type="time"
                    value={newHabit.reminderTime}
                    onChange={(e) => setNewHabit({...newHabit, reminderTime: e.target.value})}
                    required
                  />
                </div>
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn secondary"
                  onClick={() => setShowEditHabit(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn primary">
                  Update Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Journal Modal */}
      {showAddJournal && (
        <div className="modal-overlay" onClick={() => setShowAddJournal(false)}>
          <div className="modal journal-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>New Journal Entry</h3>
              <button 
                className="close-btn"
                onClick={() => setShowAddJournal(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <form onSubmit={handleAddJournal} className="modal-body">
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={newJournal.title}
                  onChange={(e) => setNewJournal({...newJournal, title: e.target.value})}
                  placeholder="What's on your mind today?"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>How are you feeling? *</label>
                <select
                  value={newJournal.mood}
                  onChange={(e) => setNewJournal({...newJournal, mood: e.target.value})}
                  required
                >
                  <option value="excellent">😄 Excellent</option>
                  <option value="good">😊 Good</option>
                  <option value="neutral">😐 Neutral</option>
                  <option value="bad">😔 Bad</option>
                  <option value="terrible">😢 Terrible</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Content *</label>
                <textarea
                  value={newJournal.content}
                  onChange={(e) => setNewJournal({...newJournal, content: e.target.value})}
                  placeholder="Write about your day, thoughts, experiences..."
                  rows="6"
                  required
                />
                <div className="word-count-display">
                  {getWordCount(newJournal.content)} words
                </div>
              </div>
              
              <div className="form-group">
                <label>Challenges Faced Today</label>
                <div className="dynamic-list">
                  {newJournal.challenges.map((item, index) => (
                    <div key={index} className="list-item">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const updated = [...newJournal.challenges]
                          updated[index] = e.target.value
                          setNewJournal({...newJournal, challenges: updated})
                        }}
                        placeholder={`Challenge ${index + 1}`}
                      />
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => {
                          const updated = newJournal.challenges.filter((_, i) => i !== index)
                          setNewJournal({...newJournal, challenges: updated})
                        }}
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="add-item-btn"
                    onClick={() => setNewJournal({...newJournal, challenges: [...newJournal.challenges, '']})}
                  >
                    <i className="fas fa-plus"></i>
                    Add Challenge
                  </button>
                </div>
              </div>
              
              <div className="form-group">
                <label>Achievements Today</label>
                <div className="dynamic-list">
                  {newJournal.achievements.map((item, index) => (
                    <div key={index} className="list-item">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const updated = [...newJournal.achievements]
                          updated[index] = e.target.value
                          setNewJournal({...newJournal, achievements: updated})
                        }}
                        placeholder={`Achievement ${index + 1}`}
                      />
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => {
                          const updated = newJournal.achievements.filter((_, i) => i !== index)
                          setNewJournal({...newJournal, achievements: updated})
                        }}
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="add-item-btn"
                    onClick={() => setNewJournal({...newJournal, achievements: [...newJournal.achievements, '']})}
                  >
                    <i className="fas fa-plus"></i>
                    Add Achievement
                  </button>
                </div>
              </div>
              
              <div className="form-group">
                <label>Goals for Tomorrow</label>
                <div className="dynamic-list">
                  {newJournal.tomorrowGoals.map((item, index) => (
                    <div key={index} className="list-item">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const updated = [...newJournal.tomorrowGoals]
                          updated[index] = e.target.value
                          setNewJournal({...newJournal, tomorrowGoals: updated})
                        }}
                        placeholder={`Tomorrow's goal ${index + 1}`}
                      />
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => {
                          const updated = newJournal.tomorrowGoals.filter((_, i) => i !== index)
                          setNewJournal({...newJournal, tomorrowGoals: updated})
                        }}
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="add-item-btn"
                    onClick={() => setNewJournal({...newJournal, tomorrowGoals: [...newJournal.tomorrowGoals, '']})}
                  >
                    <i className="fas fa-plus"></i>
                    Add Tomorrow's Goal
                  </button>
                </div>
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn secondary"
                  onClick={() => setShowAddJournal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn primary">
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Journal Modal */}
      {showViewJournal && editingJournal && (
        <div className="modal-overlay" onClick={() => setShowViewJournal(false)}>
          <div className="modal journal-view-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Journal Entry</h3>
              <button 
                className="close-btn"
                onClick={() => setShowViewJournal(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="modal-body journal-view-body">
              {/* Title */}
              <div className="view-section">
                <h2 className="journal-view-title">{editingJournal.title}</h2>
                <div className="journal-view-meta">
                  <span className={`mood-badge ${editingJournal.mood}`}>
                    <i className={`fas ${getMoodIcon(editingJournal.mood)}`}></i>
                    {editingJournal.mood}
                  </span>
                  <span className="date-badge">
                    <i className="fas fa-calendar"></i>
                    {new Date(editingJournal.createdAt).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                  <span className="time-badge">
                    <i className="fas fa-clock"></i>
                    {new Date(editingJournal.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="view-section">
                <h4 className="section-label">
                  <i className="fas fa-align-left"></i>
                  Content
                </h4>
                <div className="journal-view-content">
                  {editingJournal.content}
                </div>
                <div className="word-count-display">
                  {getWordCount(editingJournal.content)} words
                </div>
              </div>

              {/* Tags */}
              {editingJournal.tags && editingJournal.tags.length > 0 && (
                <div className="view-section">
                  <h4 className="section-label">
                    <i className="fas fa-tags"></i>
                    Tags
                  </h4>
                  <div className="journal-tags">
                    {editingJournal.tags.map((tag, index) => (
                      <span key={index} className="tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Gratitude */}
              {editingJournal.gratitude && editingJournal.gratitude.length > 0 && editingJournal.gratitude[0] && (
                <div className="view-section">
                  <h4 className="section-label">
                    <i className="fas fa-heart"></i>
                    Gratitude
                  </h4>
                  <ul className="view-list">
                    {editingJournal.gratitude.filter(item => item.trim()).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Achievements */}
              {editingJournal.achievements && editingJournal.achievements.length > 0 && editingJournal.achievements[0] && (
                <div className="view-section">
                  <h4 className="section-label">
                    <i className="fas fa-trophy"></i>
                    Achievements
                  </h4>
                  <ul className="view-list">
                    {editingJournal.achievements.filter(item => item.trim()).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Challenges */}
              {editingJournal.challenges && editingJournal.challenges.length > 0 && editingJournal.challenges[0] && (
                <div className="view-section">
                  <h4 className="section-label">
                    <i className="fas fa-exclamation-circle"></i>
                    Challenges
                  </h4>
                  <ul className="view-list">
                    {editingJournal.challenges.filter(item => item.trim()).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tomorrow Goals */}
              {editingJournal.tomorrowGoals && editingJournal.tomorrowGoals.length > 0 && editingJournal.tomorrowGoals[0] && (
                <div className="view-section">
                  <h4 className="section-label">
                    <i className="fas fa-calendar-day"></i>
                    Tomorrow's Goals
                  </h4>
                  <ul className="view-list">
                    {editingJournal.tomorrowGoals.filter(item => item.trim()).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Habit Reflections */}
              {editingJournal.habitReflections && editingJournal.habitReflections.length > 0 && (
                <div className="view-section">
                  <h4 className="section-label">
                    <i className="fas fa-check-circle"></i>
                    Habit Reflections
                  </h4>
                  <div className="reflections-list">
                    {editingJournal.habitReflections.map((reflection, index) => (
                      <div key={index} className="reflection-item">
                        <i className="fas fa-check-circle"></i>
                        <span>{reflection}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Privacy Badge */}
              {editingJournal.isPrivate && (
                <div className="privacy-badge">
                  <i className="fas fa-lock"></i>
                  <span>Private Entry</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn secondary"
                  onClick={() => setShowViewJournal(false)}
                >
                  Close
                </button>
                <button 
                  type="button"
                  className="btn primary"
                  onClick={() => {
                    setNewJournal({
                      title: editingJournal.title,
                      content: editingJournal.content,
                      mood: editingJournal.mood,
                      tags: editingJournal.tags || [],
                      habitReflections: editingJournal.habitReflections || [],
                      goalReflections: editingJournal.goalReflections || [],
                      gratitude: editingJournal.gratitude || [''],
                      challenges: editingJournal.challenges || [''],
                      achievements: editingJournal.achievements || [''],
                      tomorrowGoals: editingJournal.tomorrowGoals || [''],
                      isPrivate: editingJournal.isPrivate !== false
                    })
                    setShowViewJournal(false)
                    setShowEditJournal(true)
                  }}
                >
                  <i className="fas fa-edit"></i>
                  Edit Entry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Journal Modal */}
      {showEditJournal && editingJournal && (
        <div className="modal-overlay" onClick={() => setShowEditJournal(false)}>
          <div className="modal journal-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Journal Entry</h3>
              <button 
                className="close-btn"
                onClick={() => setShowEditJournal(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <form onSubmit={handleUpdateJournal} className="modal-body">
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={newJournal.title}
                  onChange={(e) => setNewJournal({...newJournal, title: e.target.value})}
                  placeholder="What's on your mind today?"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>How are you feeling? *</label>
                <select
                  value={newJournal.mood}
                  onChange={(e) => setNewJournal({...newJournal, mood: e.target.value})}
                  required
                >
                  <option value="excellent">😄 Excellent</option>
                  <option value="good">😊 Good</option>
                  <option value="neutral">😐 Neutral</option>
                  <option value="bad">😔 Bad</option>
                  <option value="terrible">😢 Terrible</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Content *</label>
                <textarea
                  value={newJournal.content}
                  onChange={(e) => setNewJournal({...newJournal, content: e.target.value})}
                  placeholder="Write about your day, thoughts, experiences..."
                  rows="6"
                  required
                />
                <div className="word-count-display">
                  {getWordCount(newJournal.content)} words
                </div>
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn secondary"
                  onClick={() => setShowEditJournal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn primary">
                  Update Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reminder Notification Modal */}
      {showReminderNotification && reminderNotifications.length > 0 && (
        <div className="modal-overlay notification-modal-overlay" onClick={() => {
          setShowReminderNotification(false)
          stopNotificationSound()
        }}>
          <div className="modal reminder-notification-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header reminder-header">
              <h2>⏰ Habit Reminder</h2>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowReminderNotification(false)
                  stopNotificationSound()
                }}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="modal-body reminder-body">
              {reminderNotifications.map((reminder, index) => (
                <div key={reminder.id} className="reminder-item">
                  <div className="reminder-icon">
                    <i className="fas fa-bell"></i>
                  </div>
                  <div className="reminder-content">
                    <h3>{reminder.name}</h3>
                    {reminder.description && (
                      <p className="reminder-description">{reminder.description}</p>
                    )}
                    <div className="reminder-meta">
                      <span className="reminder-time">
                        <i className="fas fa-clock"></i> {reminder.reminderTime}
                      </span>
                      <span className={`reminder-category category-${reminder.category}`}>
                        <i className="fas fa-tag"></i> {reminder.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button 
                className="btn secondary"
                onClick={() => {
                  setShowReminderNotification(false)
                  stopNotificationSound()
                }}
              >
                Dismiss
              </button>
              <button 
                className="btn primary"
                onClick={() => {
                  setShowReminderNotification(false)
                  stopNotificationSound()
                  setActiveSection('habits')
                }}
              >
                Go to Habits
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard