import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import axios from 'axios';
import { Clock, PlayCircle, StopCircle } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FuelShifts = () => {
  const { language } = useLanguage();
  const [currentShift, setCurrentShift] = useState(null);
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [pumps, setPumps] = useState([]);
  const [showOpenDialog, setShowOpenDialog] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [openData, setOpenData] = useState({
    employeeId: '',
    startDate: new Date().toISOString().split('T')[0],
    startTime: new Date().toTimeString().slice(0, 5),
    openingCash: 0
  });
  const [closeData, setCloseData] = useState({
    endDate: new Date().toISOString().split('T')[0],
    endTime: new Date().toTimeString().slice(0, 5),
    closingCash: 0
  });
  const [openingReadings, setOpeningReadings] = useState([]);
  const [closingReadings, setClosingReadings] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [shiftRes, shiftsRes, employeesRes, pumpsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/fuel/shifts/current`),
        axios.get(`${BACKEND_URL}/api/fuel/shifts`),
        axios.get(`${BACKEND_URL}/api/employees`),
        axios.get(`${BACKEND_URL}/api/fuel/pumps`)
      ]);
      
      setCurrentShift(shiftRes.data.shift);
      setShifts(shiftsRes.data.shifts);
      
      // Filter employees with fuel station permission
      const fuelEmployees = employeesRes.data.employees.filter(emp => {
        // Check if employee has fuel station role
        return emp.roleId; // You can add more specific check here
      });
      setEmployees(fuelEmployees);
      
      setPumps(pumpsRes.data.pumps);
      
      // Initialize readings
      const readings = pumpsRes.data.pumps.map(pump => ({
        pumpId: pump.id,
        pumpName: pump.name,
        reading: pump.currentReading
      }));
      setOpeningReadings(readings);
      setClosingReadings(readings);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleOpenShift = async () => {
    if (!openData.employeeId) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'يرجى اختيار الموظف' : 'Please select employee',
        variant: 'destructive'
      });
      return;
    }

    try {
      await axios.post(`${BACKEND_URL}/api/fuel/shifts/open`, {
        employeeId: openData.employeeId,
        startDate: openData.startDate,
        startTime: openData.startTime,
        openingCash: parseFloat(openData.openingCash),
        openingReadings: openingReadings.map(r => ({
          pumpId: r.pumpId,
          reading: parseFloat(r.reading)
        }))
      });
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم فتح الوردية بنجاح' : 'Shift opened successfully'
      });
      
      setShowOpenDialog(false);
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' ? 'فشل فتح الوردية' : 'Failed to open shift'),
        variant: 'destructive'
      });
    }
  };

  const handleCloseShift = async () => {
    try {
      await axios.post(`${BACKEND_URL}/api/fuel/shifts/close`, {
        shiftId: currentShift.id,
        endDate: closeData.endDate,
        endTime: closeData.endTime,
        closingCash: parseFloat(closeData.closingCash),
        closingReadings: closingReadings.map(r => ({
          pumpId: r.pumpId,
          reading: parseFloat(r.reading)
        }))
      });
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم إغلاق الوردية بنجاح' : 'Shift closed successfully'
      });
      
      setShowCloseDialog(false);
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إغلاق الوردية' : 'Failed to close shift',
        variant: 'destructive'
      });
    }
  };

  const handleReadingChange = (pumpId, value, isOpening = true) => {
    const setter = isOpening ? setOpeningReadings : setClosingReadings;
    setter(prev => prev.map(r => 
      r.pumpId === pumpId ? { ...r, reading: value } : r
    ));
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Clock className="text-purple-600" size={32} />
          <h1 className="text-2xl lg:text-3xl font-bold">
            {language === 'ar' ? 'إدارة الورديات' : 'Shift Management'}
          </h1>
        </div>
        {!currentShift ? (
          <Button onClick={() => setShowOpenDialog(true)} className="bg-green-600">
            <PlayCircle size={20} className="mr-2" />
            {language === 'ar' ? 'فتح وردية' : 'Open Shift'}
          </Button>
        ) : (
          <Button onClick={() => setShowCloseDialog(true)} className="bg-red-600">
            <StopCircle size={20} className="mr-2" />
            {language === 'ar' ? 'إغلاق الوردية' : 'Close Shift'}
          </Button>
        )}
      </div>

      {/* Current Shift */}
      {currentShift && (
        <Card className="border-2 border-green-500">
          <CardHeader className="bg-green-50">
            <CardTitle className="flex items-center justify-between">
              <span>{language === 'ar' ? 'الوردية الحالية' : 'Current Shift'}</span>
              <Badge className="bg-green-600">{language === 'ar' ? 'مفتوحة' : 'Open'}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'رقم الوردية' : 'Shift #'}</p>
                <p className="text-lg font-bold">{currentShift.shiftNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'الموظف' : 'Employee'}</p>
                <p className="text-lg font-bold">{currentShift.employeeName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'وقت الفتح' : 'Start Time'}</p>
                <p className="text-lg font-bold">{currentShift.startDate} {currentShift.startTime}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'النقدية الافتتاحية' : 'Opening Cash'}</p>
                <p className="text-lg font-bold text-green-600">{currentShift.openingCash} {language === 'ar' ? 'ر.س' : 'SAR'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Open Shift Dialog */}
      {showOpenDialog && (
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'فتح وردية جديدة' : 'Open New Shift'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'الموظف المسؤول' : 'Employee'}</Label>
                <Select value={openData.employeeId} onValueChange={(value) => setOpenData({...openData, employeeId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder={language === 'ar' ? 'اختر الموظف' : 'Select employee'} />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map(emp => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.name} - {emp.roleName || emp.position}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'النقدية الافتتاحية' : 'Opening Cash'}</Label>
                <Input 
                  type="number"
                  step="0.01"
                  value={openData.openingCash}
                  onChange={(e) => setOpenData({...openData, openingCash: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'التاريخ' : 'Date'}</Label>
                <Input 
                  type="date"
                  value={openData.startDate}
                  onChange={(e) => setOpenData({...openData, startDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'الوقت' : 'Time'}</Label>
                <Input 
                  type="time"
                  value={openData.startTime}
                  onChange={(e) => setOpenData({...openData, startTime: e.target.value})}
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-bold mb-3">{language === 'ar' ? 'قراءات عدادات الافتتاح' : 'Opening Meter Readings'}</h3>
              <div className="grid grid-cols-2 gap-3">
                {openingReadings.map(reading => (
                  <div key={reading.pumpId} className="space-y-2">
                    <Label>{reading.pumpName}</Label>
                    <Input 
                      type="number"
                      step="0.01"
                      value={reading.reading}
                      onChange={(e) => handleReadingChange(reading.pumpId, e.target.value, true)}
                      className="font-mono"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleOpenShift} className="bg-green-600">
                {language === 'ar' ? 'فتح الوردية' : 'Open Shift'}
              </Button>
              <Button variant="outline" onClick={() => setShowOpenDialog(false)}>
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Close Shift Dialog */}
      {showCloseDialog && currentShift && (
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'إغلاق الوردية' : 'Close Shift'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'النقدية الختامية' : 'Closing Cash'}</Label>
                <Input 
                  type="number"
                  step="0.01"
                  value={closeData.closingCash}
                  onChange={(e) => setCloseData({...closeData, closingCash: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'التاريخ' : 'Date'}</Label>
                <Input 
                  type="date"
                  value={closeData.endDate}
                  onChange={(e) => setCloseData({...closeData, endDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'الوقت' : 'Time'}</Label>
                <Input 
                  type="time"
                  value={closeData.endTime}
                  onChange={(e) => setCloseData({...closeData, endTime: e.target.value})}
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-bold mb-3">{language === 'ar' ? 'قراءات عدادات الإغلاق' : 'Closing Meter Readings'}</h3>
              <div className="grid grid-cols-2 gap-3">
                {closingReadings.map(reading => (
                  <div key={reading.pumpId} className="space-y-2">
                    <Label>{reading.pumpName}</Label>
                    <Input 
                      type="number"
                      step="0.01"
                      value={reading.reading}
                      onChange={(e) => handleReadingChange(reading.pumpId, e.target.value, false)}
                      className="font-mono"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCloseShift} className="bg-red-600">
                {language === 'ar' ? 'إغلاق الوردية' : 'Close Shift'}
              </Button>
              <Button variant="outline" onClick={() => setShowCloseDialog(false)}>
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Shift History */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'ar' ? 'سجل الورديات' : 'Shift History'}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'رقم الوردية' : 'Shift #'}</TableHead>
                <TableHead>{language === 'ar' ? 'الموظف' : 'Employee'}</TableHead>
                <TableHead>{language === 'ar' ? 'التاريخ والوقت' : 'Date & Time'}</TableHead>
                <TableHead>{language === 'ar' ? 'المبيعات' : 'Sales'}</TableHead>
                <TableHead>{language === 'ar' ? 'اللترات' : 'Liters'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shifts.map(shift => (
                <TableRow key={shift.id}>
                  <TableCell className="font-bold">{shift.shiftNumber}</TableCell>
                  <TableCell>{shift.employeeName}</TableCell>
                  <TableCell>
                    {shift.startDate} {shift.startTime}
                    {shift.endDate && ` - ${shift.endDate} ${shift.endTime}`}
                  </TableCell>
                  <TableCell className="text-green-600 font-bold">
                    {shift.totalSales?.toFixed(2) || '0.00'} {language === 'ar' ? 'ر.س' : 'SAR'}
                  </TableCell>
                  <TableCell className="text-blue-600 font-bold">
                    {shift.totalLiters?.toFixed(2) || '0.00'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={shift.status === 'open' ? 'default' : 'secondary'}>
                      {shift.status === 'open' ? (language === 'ar' ? 'مفتوحة' : 'Open') : (language === 'ar' ? 'مغلقة' : 'Closed')}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default FuelShifts;
