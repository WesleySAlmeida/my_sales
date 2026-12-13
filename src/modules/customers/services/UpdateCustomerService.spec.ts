import AppError from "@shared/errors/AppError";
import FakeCustomerRepository from "../domains/repositories/fakes/FakeCustomerRepositories";
import UpdateCustomerService from "./UpdateCustomerService";
import { customerMock } from "../domains/factories/customerFactory";

let updateCustomer: UpdateCustomerService;
let fakeCustomerRepository: FakeCustomerRepository;

describe("UpdateCustomerService", () => {
  beforeEach(() => {
    fakeCustomerRepository = new FakeCustomerRepository();

    updateCustomer = new UpdateCustomerService(
      fakeCustomerRepository
    );
  });

  it("should update an existing customer", async () => {
    const customer = await fakeCustomerRepository.create(
      customerMock
    );

    const updatedCustomer = await updateCustomer.execute({
      id: customer.id,
      name: "John Updated",
      email: "johnupdated@gmail.com",
    });

    expect(updatedCustomer.name).toBe("John Updated");
    expect(updatedCustomer.email).toBe("johnupdated@gmail.com");
  });

  it("should not update a non-existing customer", async () => {
    await expect(
      updateCustomer.execute({
        id: 999,
        name: "Unknown",
        email: "unknown@gmail.com",
      })
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should not update a customer with an email already in use", async () => {
    const customer = await fakeCustomerRepository.create(
      customerMock
    );

    await fakeCustomerRepository.create({
      name: "Maria",
      email: "maria@gmail.com",
    });

    await expect(
      updateCustomer.execute({
        id: customer.id,
        name: "John Updated",
        email: "maria@gmail.com",
      })
    ).rejects.toBeInstanceOf(AppError);
  });
});
