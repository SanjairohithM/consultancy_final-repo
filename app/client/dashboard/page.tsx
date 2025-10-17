"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, Video, MessageCircle, Clock, Star, Plus, Search } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import ClientLayout from "@/components/client-layout"
import { useToast } from "@/hooks/use-toast"

interface Appointment {
  _id: string
  client: {
    _id: string
    firstName: string
    lastName: string
    avatar?: string
  }
  counselor: {
    _id: string
    firstName: string
    lastName: string
    specialization: string
    avatar?: string
  }
  date: string
  time: string
  duration: number
  sessionType: string
  status: string
  notes: string
  amount: number
  paymentStatus: string
  meetingLink?: string
}

export default function ClientDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    const userType = localStorage.getItem("userType")

    if (!isAuthenticated || userType !== "client") {
      router.push("/auth/login")
    } else {
      fetchAppointments()
    }
  }, [router])

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        toast({
          title: "Authentication Error",
          description: "Please log in to access your appointments",
          variant: "destructive"
        })
        router.push("/auth/login")
        return
      }

      const response = await fetch("/api/appointments", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Client Dashboard - Appointments data:', data);
        
        // Validate appointment data structure
        if (Array.isArray(data)) {
          const validAppointments = data.filter(appointment => 
            appointment && 
            appointment._id && 
            appointment.counselor && 
            appointment.counselor._id && 
            appointment.date
          );
          setAppointments(validAppointments);
          
          // Log any invalid appointments for debugging
          const invalidAppointments = data.filter(appointment => 
            !appointment || 
            !appointment._id || 
            !appointment.counselor || 
            !appointment.counselor._id || 
            !appointment.date
          );
          if (invalidAppointments.length > 0) {
            console.warn('Found invalid appointments:', invalidAppointments);
          }
        } else {
          console.error('Invalid appointments data format:', data);
          setAppointments([]);
        }
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch appointments",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("Error fetching appointments:", error)
      toast({
        title: "Error",
        description: "Failed to fetch appointments",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const upcomingAppointments = appointments.filter((apt) => {
    if (apt.status !== "scheduled" && apt.status !== "confirmed") return false
    
    const appointmentDate = new Date(apt.date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    return appointmentDate >= today
  })

  const recentSessions = appointments.filter((apt) => apt.status === "completed").slice(0, 3)

  if (loading) {
    return (
      <ClientLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </ClientLayout>
    )
  }

  return (
    <ClientLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-6">
          <h1 className="text-2xl font-bold mb-2">Welcome back!</h1>
          <p className="text-blue-100">You have {upcomingAppointments.length} upcoming appointments this week.</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/client/book-appointment">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                <Calendar className="h-6 w-6 text-blue-600" />
                <CardTitle className="ml-2">Book Appointment</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Schedule a session with a counselor</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/client/payments">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                <MessageCircle className="h-6 w-6 text-green-600" />
                <CardTitle className="ml-2">Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">View payment history</p>
              </CardContent>
            </Card>
          </Link>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Search className="h-6 w-6 text-purple-600" />
              <CardTitle className="ml-2">Find Counselors</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">Browse available counselors</p>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Appointments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Upcoming Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingAppointments.length > 0 ? (
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => (
                  <div key={appointment._id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Avatar>
                        <AvatarImage src={appointment.counselor.avatar || "/placeholder.svg"} />
                        <AvatarFallback>
                          {appointment.counselor.firstName[0]}{appointment.counselor.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">
                          Dr. {appointment.counselor.firstName} {appointment.counselor.lastName}
                        </h3>
                        <p className="text-sm text-gray-600">{appointment.counselor.specialization}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-600">
                            {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                          </span>
                        </div>
                        {appointment.sessionType === 'video' && appointment.meetingLink && (
                          <div className="mt-2">
                            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                              Meeting Ready
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{appointment.sessionType}</Badge>
                      <Link href={`/client/session/${appointment._id}`}>
                        <Button size="sm">
                          {appointment.sessionType === "chat" ? (
                            <MessageCircle className="h-4 w-4 mr-1" />
                          ) : (
                            <Video className="h-4 w-4 mr-1" />
                          )}
                          {appointment.sessionType === "chat" ? "Start Chat" : "Join"}
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No upcoming appointments</p>
                <Link href="/client/book-appointment">
                  <Button className="mt-4">
                    <Plus className="h-4 w-4 mr-2" />
                    Book Your First Session
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Sessions</CardTitle>
            <CardDescription>Your past counseling sessions</CardDescription>
          </CardHeader>
          <CardContent>
            {recentSessions.length > 0 ? (
              <div className="space-y-4">
                {recentSessions.map((session) => (
                  <div key={session._id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">
                        Dr. {session.counselor.firstName} {session.counselor.lastName}
                      </h3>
                      <div className="flex items-center">
                        {session.rating && [...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < session.rating ? "text-yellow-400 fill-current" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                      <span>{new Date(session.date).toLocaleDateString()}</span>
                      <span>{session.duration} minutes</span>
                      <span className="capitalize">{session.sessionType}</span>
                    </div>
                    {session.feedback && <p className="text-sm text-gray-700">{session.feedback}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No sessions yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ClientLayout>
  )
}
