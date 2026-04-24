import React, { useState } from 'react';
import { useGetFeesQuery, useLazyGenerateReportQuery, useUpdateFeeMutation, useRecordPaymentMutation } from '../redux/feeApi';
import { useGetClassesQuery } from '../redux/academicApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Toast from '../components/Toast';
import Modal from '../components/Modal';
import { FaFilter, FaFilePdf, FaFileExcel, FaMoneyBillWave, FaEdit, FaHistory } from 'react-icons/fa';

const FeeManagement = () => {
  const [filters, setFilters] = useState({
    classId: '',
    status: '',
    academicYear: '',
  });

  const { data: fees, isLoading: feesLoading, refetch } = useGetFeesQuery(filters);
  const { data: classes } = useGetClassesQuery();
  const [generateReport] = useLazyGenerateReportQuery();
  const [updateFee] = useUpdateFeeMutation();
  const [recordPayment] = useRecordPaymentMutation();

  const [selectedFee, setSelectedFee] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [toast, setToast] = useState(null);

  const [paymentData, setPaymentData] = useState({
    amount: '',
    paymentMethod: 'cash',
    transactionId: '',
    remarks: '',
  });

  const [editData, setEditData] = useState({
    totalAmount: '',
    dueDate: '',
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleDownloadReport = async (format) => {
    try {
      const blob = await generateReport({ ...filters, format }).unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fee_report_${Date.now()}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setToast({ type: 'error', message: 'Failed to generate report' });
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      await recordPayment({
        id: selectedFee._id,
        ...paymentData,
        amount: Number(paymentData.amount),
      }).unwrap();
      setToast({ type: 'success', message: 'Payment recorded successfully' });
      setShowPaymentModal(false);
      setPaymentData({ amount: '', paymentMethod: 'cash', transactionId: '', remarks: '' });
      refetch();
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to record payment' });
    }
  };

  const handleUpdateFee = async (e) => {
    e.preventDefault();
    try {
      await updateFee({
        id: selectedFee._id,
        totalAmount: Number(editData.totalAmount),
        dueDate: editData.dueDate,
      }).unwrap();
      setToast({ type: 'success', message: 'Fee record updated successfully' });
      setShowEditModal(false);
      refetch();
    } catch (error) {
      setToast({ type: 'error', message: error.data?.message || 'Failed to update fee record' });
    }
  };

  if (feesLoading) return <Loader />;

  return (
    <div className="bg-bg p-6 text-text theme-transition">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-text">Fee Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => handleDownloadReport('pdf')}
            className="btn-secondary gap-2 bg-red-500 text-white hover:bg-red-600"
          >
            <FaFilePdf className="w-4 h-4" />
            PDF Report
          </button>
          <button
            onClick={() => handleDownloadReport('excel')}
            className="btn-secondary gap-2 bg-green-600 text-white hover:bg-green-700"
          >
            <FaFileExcel className="w-4 h-4" />
            Excel Report
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="surface-panel mb-6 p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-text-muted mb-1">Class</label>
            <select
              name="classId"
              value={filters.classId}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Classes</option>
              {classes?.map(cls => (
                <option key={cls._id} value={cls._id}>{cls.name} - {cls.section}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-text-muted mb-1">Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Statuses</option>
              <option value="unpaid">Unpaid</option>
              <option value="partially_paid">Partially Paid</option>
              <option value="paid">Paid</option>
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-text-muted mb-1">Academic Year</label>
            <input
              type="text"
              name="academicYear"
              value={filters.academicYear}
              onChange={handleFilterChange}
              placeholder="e.g., 2025-26"
              className="input-field"
            />
          </div>
          <button
            onClick={() => setFilters({ classId: '', status: '', academicYear: '' })}
            className="btn-secondary px-4 py-2"
          >
            Clear
          </button>
        </div>
      </div>

      {fees && fees.length > 0 ? (
        <div className="surface-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-card-alt">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-muted">Student</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-muted">Class</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-muted">Total Fee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-muted">Paid</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-muted">Due</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-muted">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-muted">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {fees.map((fee) => (
                  <tr key={fee._id} className="theme-transition hover:bg-card-alt">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-text">{fee.studentId?.name}</div>
                      <div className="text-xs text-text-muted">{fee.studentId?.rollNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted">
                      {fee.classId?.name} - {fee.classId?.section}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text font-semibold">
                      ₹{fee.totalAmount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-success">
                      ₹{fee.paidAmount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-danger">
                      ₹{fee.dueAmount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        fee.status === 'paid' ? 'bg-success-soft text-success' :
                        fee.status === 'partially_paid' ? 'bg-warning-soft text-warning' :
                        'bg-danger-soft text-danger'
                      }`}>
                        {fee.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedFee(fee);
                            setPaymentData({ ...paymentData, amount: fee.dueAmount });
                            setShowPaymentModal(true);
                          }}
                          className="btn-secondary p-2"
                          title="Record Payment"
                          disabled={fee.status === 'paid'}
                        >
                          <FaMoneyBillWave className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedFee(fee);
                            setEditData({ totalAmount: fee.totalAmount, dueDate: fee.dueDate?.split('T')[0] || '' });
                            setShowEditModal(true);
                          }}
                          className="btn-secondary p-2"
                          title="Edit Fee"
                        >
                          <FaEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedFee(fee);
                            setShowHistoryModal(true);
                          }}
                          className="btn-secondary p-2"
                          title="Payment History"
                        >
                          <FaHistory className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState title="No Fee Records" description="No fee records found for the selected filters" icon="money" />
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <Modal isOpen={true} onClose={() => setShowPaymentModal(false)} title="Record Payment">
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Amount to Pay * (Max: ₹{selectedFee.dueAmount})</label>
              <input
                type="number"
                value={paymentData.amount}
                onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                className="input-field"
                max={selectedFee.dueAmount}
                min="1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Payment Method *</label>
              <select
                value={paymentData.paymentMethod}
                onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                className="input-field"
                required
              >
                <option value="cash">Cash</option>
                <option value="online">Online</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Transaction ID / Reference</label>
              <input
                type="text"
                value={paymentData.transactionId}
                onChange={(e) => setPaymentData({ ...paymentData, transactionId: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Remarks</label>
              <textarea
                value={paymentData.remarks}
                onChange={(e) => setPaymentData({ ...paymentData, remarks: e.target.value })}
                className="input-field"
                rows="2"
              ></textarea>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
              <button type="button" onClick={() => setShowPaymentModal(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Record Payment</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Fee Modal */}
      {showEditModal && (
        <Modal isOpen={true} onClose={() => setShowEditModal(false)} title="Edit Fee Record">
          <form onSubmit={handleUpdateFee} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Total Fee Amount *</label>
              <input
                type="number"
                value={editData.totalAmount}
                onChange={(e) => setEditData({ ...editData, totalAmount: e.target.value })}
                className="input-field"
                required
              />
              <p className="text-xs text-text-muted mt-1">Paid: ₹{selectedFee.paidAmount}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Due Date</label>
              <input
                type="date"
                value={editData.dueDate}
                onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="flex justify-end space-x-3 pt-4">
              <button type="button" onClick={() => setShowEditModal(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Update Record</button>
            </div>
          </form>
        </Modal>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <Modal isOpen={true} onClose={() => setShowHistoryModal(false)} title="Payment History" size="lg">
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-4 border-b">
              <div>
                <h3 className="font-bold">{selectedFee.studentId?.name}</h3>
                <p className="text-sm text-text-muted">Roll: {selectedFee.studentId?.rollNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-sm">Total: <span className="font-bold">₹{selectedFee.totalAmount}</span></p>
                <p className="text-sm text-success">Paid: <span className="font-bold">₹{selectedFee.paidAmount}</span></p>
                <p className="text-sm text-danger">Due: <span className="font-bold">₹{selectedFee.dueAmount}</span></p>
              </div>
            </div>
            {selectedFee.payments && selectedFee.payments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-text-muted uppercase">Date</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-text-muted uppercase">Amount</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-text-muted uppercase">Method</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-text-muted uppercase">Ref</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {selectedFee.payments.map((payment, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2 text-sm">{new Date(payment.paymentDate).toLocaleDateString()}</td>
                        <td className="px-4 py-2 text-sm font-bold text-success">₹{payment.amount}</td>
                        <td className="px-4 py-2 text-sm capitalize">{payment.paymentMethod}</td>
                        <td className="px-4 py-2 text-sm text-text-muted truncate max-w-[100px]">{payment.transactionId || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-4 text-text-muted">No payment history found</p>
            )}
            <div className="flex justify-end pt-4">
              <button onClick={() => setShowHistoryModal(false)} className="btn-primary">Close</button>
            </div>
          </div>
        </Modal>
      )}

      {toast && (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
    </div>
  );
};

export default FeeManagement;
