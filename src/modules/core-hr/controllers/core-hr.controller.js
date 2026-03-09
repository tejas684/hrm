'use strict';

const coreHrService = require('../services/core-hr.service');

const createLocation = async (req, res, next) => {
  try {
    const location = await coreHrService.createLocation(req.body);
    return res.status(201).json({ success: true, data: location });
  } catch (error) {
    return next(error);
  }
};

const listLocations = async (req, res, next) => {
  try {
    const data = await coreHrService.listLocations(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const updateLocation = async (req, res, next) => {
  try {
    const location = await coreHrService.updateLocation(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: location });
  } catch (error) {
    return next(error);
  }
};

const deleteLocation = async (req, res, next) => {
  try {
    const result = await coreHrService.deleteLocation(Number(req.params.id));
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

const createDepartment = async (req, res, next) => {
  try {
    const department = await coreHrService.createDepartment(req.body);
    return res.status(201).json({ success: true, data: department });
  } catch (error) {
    return next(error);
  }
};

const listDepartments = async (req, res, next) => {
  try {
    const data = await coreHrService.listDepartments(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const updateDepartment = async (req, res, next) => {
  try {
    const department = await coreHrService.updateDepartment(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: department });
  } catch (error) {
    return next(error);
  }
};

const deleteDepartment = async (req, res, next) => {
  try {
    const result = await coreHrService.deleteDepartment(Number(req.params.id));
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

const createDesignation = async (req, res, next) => {
  try {
    const designation = await coreHrService.createDesignation(req.body);
    return res.status(201).json({ success: true, data: designation });
  } catch (error) {
    return next(error);
  }
};

const listDesignations = async (req, res, next) => {
  try {
    const data = await coreHrService.listDesignations(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const updateDesignation = async (req, res, next) => {
  try {
    const designation = await coreHrService.updateDesignation(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: designation });
  } catch (error) {
    return next(error);
  }
};

const deleteDesignation = async (req, res, next) => {
  try {
    const result = await coreHrService.deleteDesignation(Number(req.params.id));
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

const createGrade = async (req, res, next) => {
  try {
    const grade = await coreHrService.createGrade(req.body);
    return res.status(201).json({ success: true, data: grade });
  } catch (error) {
    return next(error);
  }
};

const listGrades = async (req, res, next) => {
  try {
    const data = await coreHrService.listGrades(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const updateGrade = async (req, res, next) => {
  try {
    const grade = await coreHrService.updateGrade(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: grade });
  } catch (error) {
    return next(error);
  }
};

const deleteGrade = async (req, res, next) => {
  try {
    const result = await coreHrService.deleteGrade(Number(req.params.id));
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

const createCostCenter = async (req, res, next) => {
  try {
    const costCenter = await coreHrService.createCostCenter(req.body);
    return res.status(201).json({ success: true, data: costCenter });
  } catch (error) {
    return next(error);
  }
};

const listCostCenters = async (req, res, next) => {
  try {
    const data = await coreHrService.listCostCenters(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const updateCostCenter = async (req, res, next) => {
  try {
    const costCenter = await coreHrService.updateCostCenter(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: costCenter });
  } catch (error) {
    return next(error);
  }
};

const deleteCostCenter = async (req, res, next) => {
  try {
    const result = await coreHrService.deleteCostCenter(Number(req.params.id));
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

const createEmployee = async (req, res, next) => {
  try {
    const employee = await coreHrService.createEmployee(req.body);
    return res.status(201).json({ success: true, data: employee });
  } catch (error) {
    return next(error);
  }
};

const listEmployees = async (req, res, next) => {
  try {
    const data = await coreHrService.listEmployees(req.query);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await coreHrService.getEmployeeById(Number(req.params.id));
    return res.status(200).json({ success: true, data: employee });
  } catch (error) {
    return next(error);
  }
};

const updateEmployee = async (req, res, next) => {
  try {
    const employee = await coreHrService.updateEmployee(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data: employee });
  } catch (error) {
    return next(error);
  }
};

const updateEmployeeStatus = async (req, res, next) => {
  try {
    const employee = await coreHrService.updateEmployeeStatus(Number(req.params.id), req.body.status);
    return res.status(200).json({ success: true, data: employee });
  } catch (error) {
    return next(error);
  }
};

const listEmployeeJobHistory = async (req, res, next) => {
  try {
    const history = await coreHrService.listEmployeeJobHistory(Number(req.params.id));
    return res.status(200).json({ success: true, data: history });
  } catch (error) {
    return next(error);
  }
};

const addEmployeeJobHistory = async (req, res, next) => {
  try {
    const history = await coreHrService.addEmployeeJobHistory(Number(req.params.id), req.body);
    return res.status(201).json({ success: true, data: history });
  } catch (error) {
    return next(error);
  }
};

const addEmployeeDocument = async (req, res, next) => {
  try {
    const document = await coreHrService.addEmployeeDocument({
      employeeId: Number(req.params.id),
      actorUserId: req.user.id,
      payload: req.body,
    });
    return res.status(201).json({ success: true, data: document });
  } catch (error) {
    return next(error);
  }
};

const listEmployeeDocuments = async (req, res, next) => {
  try {
    const documents = await coreHrService.listEmployeeDocuments(Number(req.params.id));
    return res.status(200).json({ success: true, data: documents });
  } catch (error) {
    return next(error);
  }
};

const updateEmployeeDocument = async (req, res, next) => {
  try {
    const document = await coreHrService.updateEmployeeDocument({
      employeeId: Number(req.params.id),
      documentId: Number(req.params.documentId),
      actorUserId: req.user.id,
      payload: req.body,
    });
    return res.status(200).json({ success: true, data: document });
  } catch (error) {
    return next(error);
  }
};

const deleteEmployeeDocument = async (req, res, next) => {
  try {
    const result = await coreHrService.deleteEmployeeDocument({
      employeeId: Number(req.params.id),
      documentId: Number(req.params.documentId),
    });
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

const listExpiringDocuments = async (req, res, next) => {
  try {
    const documents = await coreHrService.listExpiringDocuments({ days: req.query.days });
    return res.status(200).json({ success: true, data: documents });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createLocation,
  listLocations,
  updateLocation,
  deleteLocation,
  createDepartment,
  listDepartments,
  updateDepartment,
  deleteDepartment,
  createDesignation,
  listDesignations,
  updateDesignation,
  deleteDesignation,
  createGrade,
  listGrades,
  updateGrade,
  deleteGrade,
  createCostCenter,
  listCostCenters,
  updateCostCenter,
  deleteCostCenter,
  createEmployee,
  listEmployees,
  getEmployeeById,
  updateEmployee,
  updateEmployeeStatus,
  listEmployeeJobHistory,
  addEmployeeJobHistory,
  addEmployeeDocument,
  listEmployeeDocuments,
  updateEmployeeDocument,
  deleteEmployeeDocument,
  listExpiringDocuments,
};
