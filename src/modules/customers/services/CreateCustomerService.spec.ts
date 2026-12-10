import AppError from "@shared/errors/AppError";
import FakeCustomerRepository from "../domains/repositories/fakes/FakeCustomerRepositories";
import CreateCustomerService from "./CreateCustomerService";
import { customerMock } from "../domains/factories/customerFactory";

let createCustomer: CreateCustomerService;
let fakeCustomerRepository: FakeCustomerRepository;

describe('CreateCustomerService', () => {
  beforeEach(() => {
    fakeCustomerRepository = new FakeCustomerRepository();
    createCustomer = new CreateCustomerService(fakeCustomerRepository);
  });

  it('should create a new customer', async ()=> {


    const customer = await createCustomer.execute(customerMock);

    expect(customer).toHaveProperty('id');
    expect(customer.email).toBe('john@gmail.com');
  });

  it('should not be able to create a new customer with same email from another', async ()=> {

    await createCustomer.execute(customerMock);

      await expect(createCustomer.execute(customerMock)).rejects.toBeInstanceOf(AppError);
  });
});
